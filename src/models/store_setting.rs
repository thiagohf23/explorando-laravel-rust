use laravel::model::{create, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct StoreSetting {
    pub id: u64,
    #[default]
    pub theme_preset: String,
    pub hero_badge: String,
    pub hero_title: String,
    pub hero_subtitle: String,
    #[default]
    pub promo_banner_enabled: bool,
    pub promo_banner_text: String,
    pub promo_banner_coupon_code: Option<String>,
    pub free_shipping_threshold: Decimal,
    #[default]
    pub snow_enabled: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl StoreSetting {
    pub async fn current() -> laravel::Result<Self> {
        if let Some(existing) = Self::query().order_by(Self::id.asc()).first().await? {
            return Ok(existing);
        }

        let threshold: Decimal = "299.00".parse().expect("valid decimal");
        create!(StoreSetting {
            theme_preset: "natal",
            hero_badge: "Especial de Natal · Edição Tech 2026",
            hero_title: "Natal LojaRust: Upgrade completo no seu setup",
            hero_subtitle: "Aproveite os cupons natalinos, entrega expressa com cálculo em tempo real e desconto extra no Pix.",
            promo_banner_enabled: true,
            promo_banner_text: "Natal Tech: use o cupom NATAL15 para 15% OFF acima de R$ 200 ou FRETENATAL para frete grátis!",
            promo_banner_coupon_code: Some("NATAL15".to_string()),
            free_shipping_threshold: threshold,
            snow_enabled: true,
        })
        .await
    }
}
