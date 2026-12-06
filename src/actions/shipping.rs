use laravel::numeric::Decimal;
use laravel::validation::invalid;
use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
pub struct ShippingQuote {
    pub method: String,
    pub label: String,
    pub description: String,
    pub days: i32,
    pub cost: Decimal,
    pub free_applied: bool,
    pub cep: String,
    pub region_name: String,
}

pub fn default_free_shipping_threshold() -> Decimal {
    "299.00".parse().expect("valid decimal")
}

pub fn normalize_cep(raw: &str) -> Option<String> {
    let digits: String = raw.chars().filter(char::is_ascii_digit).collect();
    if digits.len() != 8 {
        return None;
    }
    Some(format!("{}-{}", &digits[0..5], &digits[5..8]))
}

pub fn quote_shipping(
    raw_cep: &str,
    subtotal: &Decimal,
    total_weight_grams: i32,
    free_threshold: &Decimal,
    coupon_free_shipping: bool,
) -> laravel::Result<Vec<ShippingQuote>> {
    let Some(cep) = normalize_cep(raw_cep) else {
        invalid!(cep => "Informe um CEP válido com 8 dígitos (ex.: 01310-100).");
    };

    let first_digit = cep.chars().next().unwrap_or('0');
    let (region_name, pac_base_cents, sedex_base_cents, base_days) = match first_digit {
        '0' | '1' => ("São Paulo e Grande SP", 1490_i64, 2490_i64, 3),
        '2' => ("Rio de Janeiro e Espírito Santo", 1790, 2990, 4),
        '3' => ("Minas Gerais", 1890, 3190, 4),
        '8' | '9' => ("Região Sul", 2090, 3490, 5),
        '4' | '5' => ("Região Nordeste", 2590, 4290, 7),
        _ => ("Norte e Centro-Oeste", 2790, 4690, 8),
    };

    let extra_kg = i64::from((total_weight_grams - 1000).max(0) / 1000);
    let pac_cents = pac_base_cents + extra_kg * 350;
    let sedex_cents = sedex_base_cents + extra_kg * 650;

    let qualifies_free = coupon_free_shipping || *subtotal >= *free_threshold;
    let pac_cost = if qualifies_free {
        Decimal::from(0)
    } else {
        cents_to_decimal(pac_cents)
    };
    let sedex_cost = if coupon_free_shipping {
        Decimal::from(0)
    } else {
        cents_to_decimal(sedex_cents)
    };

    Ok(vec![
        ShippingQuote {
            method: "pac".to_string(),
            label: "Econômico (PAC)".to_string(),
            description: if coupon_free_shipping {
                format!("Frete grátis por cupom para {region_name}")
            } else if *subtotal >= *free_threshold {
                format!(
                    "Frete grátis acima de R$ {} para {region_name}",
                    free_threshold.with_scale(2)
                )
            } else {
                format!("Entrega econômica rastreada para {region_name}")
            },
            days: base_days,
            cost: pac_cost,
            free_applied: qualifies_free,
            cep: cep.clone(),
            region_name: region_name.to_string(),
        },
        ShippingQuote {
            method: "sedex".to_string(),
            label: "Expresso (SEDEX)".to_string(),
            description: if coupon_free_shipping {
                format!("Expresso grátis por cupom para {region_name}")
            } else {
                format!("Entrega prioritária aérea/rodoviária para {region_name}")
            },
            days: (base_days / 2).max(1),
            cost: sedex_cost,
            free_applied: coupon_free_shipping,
            cep: cep.clone(),
            region_name: region_name.to_string(),
        },
        ShippingQuote {
            method: "pickup".to_string(),
            label: "Retirada na Loja (SP)".to_string(),
            description: "Retire em até 24h úteis no balcão da Av. Paulista".to_string(),
            days: 1,
            cost: Decimal::from(0),
            free_applied: false,
            cep,
            region_name: region_name.to_string(),
        },
    ])
}

pub fn find_quote(
    raw_cep: &str,
    subtotal: &Decimal,
    total_weight_grams: i32,
    free_threshold: &Decimal,
    coupon_free_shipping: bool,
    method: &str,
) -> laravel::Result<ShippingQuote> {
    let quotes = quote_shipping(
        raw_cep,
        subtotal,
        total_weight_grams,
        free_threshold,
        coupon_free_shipping,
    )?;
    if let Some(found) = quotes.into_iter().find(|q| q.method == method) {
        return Ok(found);
    }

    invalid!(shipping_method => "Modalidade de frete inválida.");
}

fn cents_to_decimal(cents: i64) -> Decimal {
    format!("{}.{:02}", cents / 100, (cents % 100).abs())
        .parse()
        .expect("valid decimal cents")
}
