# Sistema de Inteligência Climática & Hídrica — Data Vision

> Plataforma executiva e analítica para **Análise Descritiva e Preditiva de Riscos Climáticos e Hídricos na Agricultura Brasileira**, desenvolvida pelo grupo **Data Vision**.

![Next.js](https://img.shields.io/badge/Next.js-15.4.9-0F3D2E?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.1-0F3D2E?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-0F3D2E?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.11-0F3D2E?style=flat-square&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3.11.3-0F3D2E?style=flat-square)
![D3-Geo](https://img.shields.io/badge/D3--Geo-3.1.2-0F3D2E?style=flat-square)

---

## Sumário

- [Contexto do Projeto](#contexto-do-projeto)
- [Equipe Data Vision](#equipe-data-vision)
- [Funcionalidades Principais](#funcionalidades-principais)
- [Arquitetura e Estrutura de Pastas](#arquitetura-e-estrutura-de-pastas)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Como Executar Localmente](#como-executar-localmente)

---

## Contexto do Projeto

Este sistema foi desenvolvido para a **2ª unidade da disciplina de Introdução à Ciência de Dados**, tendo como **Tema: Agricultura** — explorando como a Ciência de Dados pode contribuir diretamente para o setor agropecuário brasileiro na previsão de impactos climáticos e hidrológicos sobre a produção, apoiando a análise de informações, a antecipação de riscos e a tomada de decisão mais eficiente.

### Delimitação do Problema

A produção agrícola nacional enfrenta elevada vulnerabilidade diante de eventos hidrometeorológicos extremos e assimetrias regionais severas — como estiagens prolongadas e redução de reservas hídricas no Semiárido Nordestino, excesso pluviométrico e cheias nas bacias hidrográficas da Região Sul, e oscilações térmicas e fenológicas associadas a ciclos ENSO (*El Niño* / *La Niña*) no Centro-Oeste e Norte. Sem integração territorial entre dados meteorológicos, hidrológicos e zoneamento agrícola, gestores e produtores reagem tardiamente às quebras de safra.

### Aplicações Analíticas Propostas

A plataforma unifica visualização geoespacial multinível, estatística inferencial e modelagem probabilística em uma interface única:

- **Exploração Descritiva Multiescala:** consolidação de indicadores pluviométricos, térmicos, de umidade relativa, índice padronizado de precipitação (SPI) e volume de reservatórios do nível nacional até a malha municipal do IBGE.
- **Análise Preditiva & Correlação Estatística:** modelagem de regressão linear simples entre variáveis climáticas e produtividade/armazenamento hídrico, correlograma de Pearson e simulação interativa de distribuições discretas (Bernoulli, Binomial e Poisson) para eventos extremos.
- **Antecipação de Cenários (90 Dias):** projeções com intervalo de confiança (IC 95%) para probabilidade de chuva regular, anomalia pluviométrica e evolução dos reservatórios.

### Decisões Estratégicas Apoiadas pelo Painel

- **Definição de Janelas de Plantio:** consulta interativa aos decêndios do Zoneamento Agrícola de Risco Climático (**ZARC / MAPA**) por classe de solo (Tipo 1, Tipo 2 e Tipo 3) e faixas de risco (`20%`, `30%` e `40%`).
- **Mitigação de Riscos Agroclimáticos:** identificação antecipada de municípios prioritários com recomendações técnicas (irrigação localizada noturna, escalonamento de semeadura, drenagem de várzeas e escolha de cultivares tolerantes).
- **Monitoramento de Recursos Hídricos:** acompanhamento contínuo do volume útil de reservatórios estratégicos (**ANA SAR**) e classificação comparativa entre déficit severo e risco de cheia.
- **Planejamento de Cenários e Comunicação Executiva:** comparação interanual por Ano-Safra (`2024`, `2025`, `2026`) e emissão rápida de Boletins Executivos em PDF (formato A4) e CSV.

---

## Equipe Data Vision

| Integrante | Papel no Grupo |
| :--- | :--- |
| **Apollo Borges Morais** | Relator |
| **Leonardo Ivan da Silva Alexandre** | Apresentador |
| **Emerson dos Santos Rodrigues** | Integrante |
| **Felipe Ferreira Santos** | Integrante |
| **Lucas Barbosa de Araújo** | Integrante |
| **Luiz Paulo Guimarães Santos** | Integrante |
| **Sabriny Fatima Silva Xavier** | Integrante |
| **Wanderson Vinícius da Silva Guimarães** | Integrante |

---

## Funcionalidades Principais

### 1. Visões de Mapa Interativo (`Panorama Nacional` e `Detalhamento Regional`)

A barra lateral organiza a navegação geográfica em duas visões complementares sob o grupo **VISÕES DE MAPA**, integradas ao breadcrumb interativo no cabeçalho (`HeaderBar`):

- **Panorama Nacional:** inicia com a malha oficial das **27 Unidades Federativas** (`/geo/br-ufs.json`). Um clique simples em qualquer estado realiza o *drill-down* imediato para a malha de municípios daquela UF.
- **Detalhamento Regional:** inicia com as **5 Macrorregiões Brasileiras** (`/geo/br-regioes.json`), permitindo navegar progressivamente por **Macrorregião → Estados da Região → Municípios do Estado**.
- **Navegação Fluida & Controles do Mapa (`BrazilMap`):**
  - **Drill-Down com Clique Único:** diferenciação inteligente entre clique (`<= 5px` de deslocamento) e arraste (*pan*), selecionando o território e atualizando o painel analítico instantaneamente.
  - **Botões Contextuais e Breadcrumb:** botões de ação contextual (*"Explorar estados"*, *"Ver municípios de {UF}"*, *"← Voltar"*) no topo do mapa e no cabeçalho do painel direito.
  - **Cabeçalho Dinâmico (`getMapHeaderInfo`):** título, subtítulo e selo de fonte de dados se adaptam automaticamente ao cruzamento entre o recorte geográfico atual e a camada temática ativa.
  - **Zoom Ancorado no Cursor & Pan Suave:** interação com roda do mouse (`wheel` não-passivo com `requestAnimationFrame`), botões `+`, `-`, reset (`1.0x` a `8.0x`), além de busca rápida de municípios no nível estadual.
  - **Tooltips & Rótulos Flutuantes:** *hover tooltip* dinâmico com métricas da camada ativa e alternador para exibir ou ocultar rótulos sobre os centroides (`Mostrar rótulos` / `Ocultar rótulos`).

### 2. Camadas Temáticas Sincronizadas (Painel Direito — `RightDrawer`)

O painel analítico direito conta com **4 abas temáticas** que comandam simultaneamente a **coloração coroplética do mapa**, a **legenda inferior**, as **métricas do tooltip** e todos os **KPIs e gráficos (Recharts / SVG)** do território selecionado (`Brasil`, `Macrorregião`, `Estado` ou `Município`):

1. **`1. Clima Iminente` (`INMET / INPE / CEMADEN`)**
   - KPIs de precipitação média (`mm`), temperatura média (`°C`) com anomalia e alertas ativos / índice de risco.
   - Gráfico comparativo de chuva por macrorregião/estado ou acumulado diário dos últimos 7 dias (no nível estadual/municipal).
   - Distribuição dos níveis de alerta climático (rosca CEMADEN) nos recortes macro, histograma Temperatura × Umidade Relativa e *boxplot* pluviométrico por mesorregião (com destaque detalhado para a Paraíba).
2. **`2. Seca & Alagamento` (`ANA SAR / Monitor de Secas`)**
   - Escala coroplética dual diferenciando estresse hídrico/seca (tons de vermelho) e excesso hídrico/alagamento (tons de azul).
   - Indicador semicircular (*gauge*) de capacidade média e barras individuais dos principais reservatórios regionais (ex.: Sobradinho, Itaparica, Coremas/Mãe d’Água, Furnas, Cantareira, Itaipu, Tucuruí, Serra da Mesa).
   - Barra empilhada de severidade (`Cheia / Excesso` vs. `Normal` vs. `Estiagem / Seca`), índice **SPI**, cota fluviométrica e série histórica de anomalia pluviométrica em 12 meses.
3. **`3. Safra & ZARC` (`IBGE PAM / MAPA ZARC`)**
   - Coloração do mapa pelas faixas oficiais de risco agroclimático ZARC (`20%` ideal, `30%` atenção e `40%` restrito).
   - KPIs de Valor Bruto da Produção (`PAM`) e rendimento médio (`kg/ha`), gráfico comparativo de área plantada vs. colhida por cultura regional, *boxplot* de dispersão de rendimento e **Calendário Interativo ZARC** (18 decêndios de Outubro a Março × Solo Tipo 1, Tipo 2 e Tipo 3).
4. **`4. Previsões` (`INPE / Modelos ENSO`)**
   - Escala de anomalia pluviométrica projetada para **90 dias**.
   - Gráfico composto (*ComposedChart*) com faixa de intervalo de confiança de 95% (`IC 95%`), probabilidade de chuva regular e projeção de volume dos reservatórios, acompanhado de tabela com territórios prioritários em risco e recomendação técnica contextualizada.

### 3. Laboratório Estatístico (`StatisticalLab`)

Módulo dedicado às ferramentas de análise quantitativa da disciplina, acessível pela seção **FERRAMENTAS ANALÍTICAS** na barra lateral:

- **Regressão Linear Simples:** gráfico de dispersão com reta ajustada (`Ŷ`), coeficiente de determinação (`R²`), `p-valor` e interpretação agronômica automática para combinações selecionáveis entre variáveis explicativas (`Precipitação`, `Temperatura Média`, `Umidade Relativa`) e variáveis resposta (`Rendimento da Safra` em kg/ha e `Volume Útil ANA` em %).
- **Matriz de Correlação de Pearson (`Correlograma 5×5`):** mapa de calor interativo cruzando Precipitação, Temperatura, Umidade Relativa, Volume ANA e Produtividade, com inspeção detalhada de força e direção da correlação (`r`) por célula.
- **Distribuições de Probabilidade Discretas:** simuladores interativos com controles deslizantes em tempo real para:
  - **Bernoulli** ($p$ de evento extremo em janela crítica);
  - **Binomial** ($n = 30$ dias, cálculo de PMF e média esperada $\mu = n \cdot p$);
  - **Poisson** (frequência de eventos extremos severos por safra em função da taxa $\lambda$, com cálculo de probabilidade acumulada).

### 4. Central de Alertas & Boletins Executivos (`AlertCenter` e `ExecutiveReportModal`)

- **Faixa de Notícias em Tempo Real (`NewsTicker`):** boletim contínuo no topo da aplicação com destaques de monitoramento hidrológico e climático.
- **Feed Filtrável de Avisos Oficiais:** busca textual por órgão, região ou tema e filtros por categoria (`Todos os Alertas`, `El Niño 2026/2027`, `Crítico / Seca`, `Crítico / Chuvas`, `Boletins ZARC`), além de atalho pelo sino de notificações no cabeçalho.
- **Boletim Executivo (PDF A4 / CSV):** pré-visualização estruturada em layout A4 consolidando KPIs nacionais/regionais (`IBGE PAM`, `ANA SAR`, `Perdas CNM`), tabela síntese por macrorregião e recomendações prioritárias, com suporte direto a **Imprimir / Salvar PDF** (`window.print()`) e **Exportar CSV** (codificação UTF-8 com BOM e delimitador `;`).

### 5. Filtro Global de Ano-Safra (`2024`, `2025`, `2026`)

Seletor global na barra lateral (`Ano-Safra`) que recalibra deterministicamente os regimes de chuva, anomalias térmicas, volumes de reservatórios, classes ZARC, produtividades, legendas do mapa e relatórios executivos, mantendo visível a lista de **Fontes Conectadas** (`INMET / INPE`, `ANA SAR`, `IBGE PAM`, `MAPA ZARC`).

---

## Arquitetura e Estrutura de Pastas

### Arquitetura 100% Resiliente a Operação Offline

O projeto foi estruturado para operar sem falhas mesmo em ambientes sem acesso externo à internet durante apresentações ou avaliações:

1. **Malhas Cartográficas Locais Pré-Processadas (`public/geo/`):**
   - O script `scripts/download-geo.mjs` realiza o download oficial da **API Malhas v3 do IBGE** (com `qualidade=minima`) e dos metadados municipais da **API Localidades v1**, gerando **61 arquivos JSON** estáticos servidos diretamente em `public/geo/`:
     - `br-ufs.json` (27 Unidades Federativas) e `br-regioes.json` (5 Macrorregiões);
     - `regiao-{N|NE|CO|SE|S}.json` (estados de cada macrorregião);
     - `uf-{SIGLA}.json` (malha municipal de cada uma das 27 UFs);
     - `municipios-{SIGLA}.json` (índice compacto de nomes, códigos IBGE, microrregiões e mesorregiões).
   - Durante o pré-processamento, todos os polígonos GeoJSON passam por `@turf/rewind` (`{ reverse: true }`) para corrigir a orientação (*winding order*) exigida pela projeção esférica do `d3-geo`, evitando inversão de preenchimento e garantindo renderização imediata no navegador.
   - Em `lib/ibge.ts`, a função `fetchIbgeMalha` consulta primeiro o arquivo local `/geo/*.json` (com cache em memória `Map`) e só recorre aos endpoints remotos do IBGE caso o asset local não esteja disponível, aplicando `rewindForD3` dinamicamente no fallback.

2. **Motor Determinístico de Métricas Territoriais (`lib/geoMetrics.ts`):**
   - Utiliza hash FNV-1a e gerador pseudoaleatório com semente fixa `(territoryId, regionCode, year)` combinados a âncoras geográficas regionais e estaduais (`STATE_ANCHORS`) para produzir métricas orgânicas, consistentes e geograficamente coerentes para todas as 5 macrorregiões, 27 UFs e milhares de municípios (ex.: menor pluviosidade e reservatórios entre `25%`–`55%` no Semiárido Nordestino; maior volume hídrico e risco de cheias no Sul; perfis de soja/milho/algodão no Centro-Oeste).

### Estrutura do Repositório

```text
.
├── app/
│   ├── globals.css                 # Tokens de tema Tailwind v4, estilos de ticker e impressão A4
│   ├── layout.tsx                  # Configuração de fontes (Poppins, PT Sans, Source Code Pro) e metadados
│   └── page.tsx                    # Orquestração principal de estado, navegação, mapa, painel e modais
├── components/
│   ├── AlertCenter.tsx             # Feed de avisos oficiais, filtros e prévia do boletim A4
│   ├── BrazilMap.tsx               # Mapa D3-Geo interativo (pan, zoom no cursor, drill-down, busca, tooltips)
│   ├── ExecutiveReportModal.tsx    # Modal de Boletim Executivo A4 com impressão PDF e exportação CSV
│   ├── HeaderBar.tsx               # Cabeçalho institucional, breadcrumb dinâmico e sineta de alertas
│   ├── NewsTicker.tsx              # Letreiro contínuo de boletins climáticos e hídricos
│   ├── RightDrawer.tsx             # Painel direito com as 4 abas temáticas sincronizadas e gráficos Recharts
│   ├── Sidebar.tsx                 # Menu lateral (Visões de Mapa, Ferramentas Analíticas, Ano-Safra e Fontes)
│   └── StatisticalLab.tsx          # Regressão Linear Simples, Correlograma de Pearson e Distribuições Discretas
├── data/
│   └── mockData.ts                 # Catálogo de regiões, 27 UFs, calendário ZARC, alertas e séries base
├── hooks/
│   └── use-mobile.ts               # Hook utilitário para detecção de viewport móvel
├── lib/
│   ├── geoMetrics.ts               # Motor determinístico de métricas, cabeçalhos, cores coropléticas e legendas
│   ├── geoMetrics.test.ts          # Testes unitários automatizados (node:test) para lib/geoMetrics.ts
│   ├── ibge.ts                     # Cliente offline-first para malhas e localidades IBGE com cache e rewind
│   └── utils.ts                    # Utilitário `cn` (clsx + tailwind-merge)
├── public/
│   ├── assets/                     # Recursos estáticos públicos
│   └── geo/                        # 61 arquivos GeoJSON e metadados municipais do IBGE pré-processados
├── scripts/
│   └── download-geo.mjs            # Script Node.js para baixar e aplicar rewind nas malhas oficiais do IBGE
├── types/
│   └── datavision.ts               # Tipagens TypeScript compartilhadas (GeoSelection, TerritoryMetrics, etc.)
├── metadata.json                   # Metadados do aplicativo DataVision
├── next.config.ts                  # Configuração do Next.js (standalone, TypeScript estrito, motion)
├── package.json                    # Scripts e dependências do projeto
├── postcss.config.mjs              # Configuração PostCSS / Tailwind CSS v4
└── tsconfig.json                   # Configuração do compilador TypeScript
```

---

## Tecnologias Utilizadas

Dependências principais registradas em `package.json`:

| Categoria | Tecnologia | Versão | Uso no Projeto |
| :--- | :--- | :--- | :--- |
| **Framework & UI** | `next` / `react` / `react-dom` | `^15.4.9` / `^19.2.1` | Estrutura App Router, renderização cliente e interatividade |
| **Linguagem** | `typescript` | `5.9.3` | Tipagem estrita de métricas territoriais, estados e componentes |
| **Estilização** | `tailwindcss` / `@tailwindcss/postcss` / `tw-animate-css` | `4.1.11` / `^1.4.0` | Sistema visual com tokens semânticos, utilitários e responsividade |
| **Cartografia** | `d3-geo` / `@turf/rewind` | `^3.1.2` / `^7.5.1` | Projeção Mercator adaptativa (`fitExtent`) e correção de polígonos GeoJSON |
| **Visualização de Dados** | `recharts` | `^3.11.3` | Gráficos de barras, rosca, dispersão, área/linha composta (IC 95%) |
| **Ícones & Animações** | `lucide-react` / `motion` | `^0.553.0` / `^12.23.24` | Iconografia técnica e transições suaves entre visões |
| **Utilitários** | `clsx` / `tailwind-merge` / `class-variance-authority` | `^2.1.1` / `^3.3.1` / `^0.7.1` | Composição segura de classes e variantes de componentes |
| **Qualidade & Tipagem** | `eslint` / `eslint-config-next` / `@types/*` | `9.39.1` / `16.0.8` | Lint e definições de tipo para Node, React, D3-Geo e GeoJSON |

---

## Como Executar Localmente

### Pré-requisitos

- **Node.js** `>= 20.x`
- **npm** (ou gerenciador compatível)

### Passo a passo

1. **Clone o repositório:**

```bash
git clone <url-do-repositorio>
cd <nome-da-pasta-do-projeto>
```

2. **Instale as dependências:**

```bash
npm install
```

3. **Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

Acesse a aplicação em [http://localhost:3000](http://localhost:3000).

### Comandos Adicionais

- **Compilação de produção e inicialização:**

```bash
npm run build
npm start
```

- **Verificação de lint (`ESLint`):**

```bash
npm run lint
```

- **Execução dos testes unitários das métricas territoriais (`node:test`):**

```bash
npx tsx --test lib/geoMetrics.test.ts
```

- **(Opcional) Atualizar localmente as malhas GeoJSON do IBGE:**
  Os 61 arquivos em `public/geo/` já estão incluídos no repositório para funcionamento 100% offline. Caso deseje baixá-los novamente direto da API oficial do IBGE e reprocessar o *winding* com `@turf/rewind`, execute:

```bash
node scripts/download-geo.mjs
```
