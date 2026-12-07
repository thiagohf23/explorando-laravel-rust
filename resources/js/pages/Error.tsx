import { Link } from '@inertiajs/react';
import { ArrowLeftIcon, AlertTriangleIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground">
            <Card className="w-full max-w-md shadow-sm">
                <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                        <Badge variant="destructive" className="font-mono">
                            <AlertTriangleIcon data-icon="inline-start" />
                            Erro {error.status}
                        </Badge>
                    </div>
                    <CardTitle className="pt-1 text-xl">Algo não saiu como esperado</CardTitle>
                    <CardDescription>{error.message}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                    Verifique o endereço acessado ou volte para a página inicial da loja para continuar navegando.
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/">
                            <ArrowLeftIcon data-icon="inline-start" />
                            Voltar para a Loja
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
