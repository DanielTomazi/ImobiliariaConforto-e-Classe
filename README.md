# Imobiliária Conforto e Classe

Site de uma imobiliária fictícia, feito em Angular. A abertura traz uma casa em 3D que muda de luz conforme a hora do dia, e o restante do site permite buscar, comparar, financiar e agendar visitas.

**[Acesse o site](https://imobiliaria-conforto-e-classe.vercel.app)**

![Página inicial durante o dia, com a maquete 3D da casa](docs/home-dia.webp)

## Um passeio pelo site

### A casa em qualquer hora do dia

A maquete é gerada por código com Three.js, sem arquivo de modelo. Arraste para girar a casa e mova o controle para ir das 5h às 22h: o sol percorre o céu, as sombras acompanham e, à noite, as janelas e a piscina se acendem.

![Página inicial à noite, com as luzes da casa acesas](docs/home-noite.webp)

### Vitrine de imóveis

No computador, a seção fica presa na tela e a rolagem vertical move os cards para o lado. No celular, vira um carrossel para passar com o dedo. Ao abrir um imóvel, a foto do card se transforma na foto da página, com a View Transitions API.

![Vitrine horizontal com os imóveis em destaque](docs/vitrine.webp)

### Mapa das cidades

O contorno do Brasil é um SVG em pontos, criado a partir de dados geográficos do Natural Earth. Cada marcador mostra a casa disponível na cidade.

![Mapa do Brasil em pontos com seis cidades marcadas](docs/mapa.webp)

### Simulador de financiamento

Calcula parcelas nos sistemas SAC e Price a partir da entrada, do prazo e dos juros. O gráfico separa amortização e juros por ano, funciona pelo teclado e também tem versão em tabela.

![Simulador de financiamento com gráfico de colunas por ano](docs/simulador.webp)

### Catálogo com filtros e comparação

Os filtros ficam na URL, então uma busca pode ser salva ou enviada por link. Os favoritos continuam salvos na próxima visita, e até três casas podem ser comparadas lado a lado.

![Catálogo com filtros e barra de comparação](docs/catalogo.webp)

### Página do imóvel

Os pontos sobre a foto aproximam a imagem e explicam cada detalhe da casa. Mais abaixo, a agenda de visitas gera um arquivo `.ics`, aceito pelo Google Agenda, Outlook e Apple Calendar.

![Página da Residência Lazer com um ponto da foto ampliado](docs/imovel.webp)

### No celular

O layout foi testado de 320 px a 1920 px de largura.

![Quatro telas do site no celular](docs/mobile.webp)

## Outros recursos

- Busca rápida com `Ctrl K`, que ignora acentos
- Formulário de contato com validação e máscara de telefone
- Navegação por teclado e respeito à preferência por menos movimento
- Páginas e cena 3D carregadas sob demanda
- Foto no lugar da maquete quando o navegador não tem WebGL

## Tecnologias

- Angular 22, com componentes standalone e signals
- TypeScript
- SCSS
- Three.js

## Como executar

É preciso ter o [Node.js](https://nodejs.org) em uma versão compatível com o Angular 22 (22.22.3, 24.15 ou 26 em diante).

```bash
git clone https://github.com/DanielTomazi/ImobiliariaConforto-e-Classe.git
cd ImobiliariaConforto-e-Classe
npm install
npm start
```

O site abre em `http://localhost:4200`. Para gerar a versão de produção, use `npm run build`.

## Estrutura

```
src/
├── app/
│   ├── core/        dados, modelos, serviços e cálculos
│   ├── layout/      cabeçalho, rodapé, busca rápida e comparador
│   ├── shared/      componentes usados em mais de uma página
│   └── features/    páginas: home, catálogo, imóvel e desenvolvedor
└── styles/          cores, base, componentes e transições
public/              imagens do site
docs/                imagens deste README
```

## Aviso

A empresa, os imóveis, os preços e os contatos são fictícios. O projeto tem fins educacionais e de portfólio, e os formulários não enviam dados.

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).

## Autor

**Daniel Tomazi**: [GitHub](https://github.com/DanielTomazi) e [LinkedIn](https://www.linkedin.com/in/daniel-tomazi/)
