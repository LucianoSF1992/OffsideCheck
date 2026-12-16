# OffsideCheck

**Plataforma de apoio à análise visual de impedimento no futebol.**\
**A visual support platform for football (soccer) offside analysis.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vite.dev/)

------------------------------------------------------------------------

## 🇧🇷 Português

### Sobre o projeto

O **OffsideCheck** é um projeto pessoal em desenvolvimento que oferece
ferramentas visuais para auxiliar na análise de possíveis situações de
impedimento no futebol.

A aplicação permite carregar uma imagem ou vídeo de uma jogada, ajustar
manualmente referências geométricas da perspectiva do campo, marcar
jogadores e bola e projetar uma linha de referência para apoiar a
avaliação da posição dos atacantes.

A análise é baseada em marcações manuais. O resultado é uma estimativa
visual e depende da qualidade da imagem, da calibração e da precisão dos
pontos selecionados pelo usuário.

O OffsideCheck é uma ferramenta de apoio visual e educacional. Não
substitui a interpretação da arbitragem nem constitui uma decisão
oficial.

### Status atual --- v0.7.5

**Funcionalidades implementadas**

-   [x] Interface desenvolvida com React, TypeScript e Vite.
-   [x] Carregamento e visualização de imagens e vídeos.
-   [x] Calibração manual da perspectiva do campo com eixos auxiliares.
-   [x] Ponto de referência compartilhado e pontos de ajuste dos eixos.
-   [x] Opção para redefinir as linhas de calibração.
-   [x] Marcação manual de jogadores e da bola.
-   [x] Cálculo e projeção visual da linha de impedimento a partir das
    referências e marcações realizadas.
-   [x] Limitação da linha projetada ao trecho definido pelas linhas
    laterais do campo.
-   [x] Exibição do resultado geral e do veredito individual dos
    atacantes.
-   [x] Instruções de utilização e resultado apresentados abaixo da
    imagem.
-   [x] Interface com ajustes responsivos para telas menores.

**Em desenvolvimento / planejado**

-   [ ] Aprimorar a precisão geométrica e os mecanismos de validação da
    análise.
-   [ ] Adicionar testes automatizados.
-   [ ] Aprimorar a experiência de uso em dispositivos móveis,
    especialmente a interação por toque.
-   [ ] Avaliar uma opção de detecção automática assistida por visão
    computacional, mantendo a possibilidade de revisão e correção
    manual.

### Tecnologias

  -----------------------------------------------------------------------
  Tecnologia                          Finalidade
  ----------------------------------- -----------------------------------
  React                               Construção da interface

  TypeScript                          Tipagem estática e organização do
                                      código

  Vite                                Ambiente de desenvolvimento e build

  ESLint                              Análise estática e padronização do
                                      código

  SVG / CSS                           Desenho e interação com eixos,
                                      pontos e linhas de análise
  -----------------------------------------------------------------------

### Deploy

A versão atual do frontend está publicada e pode ser acessada em:

**<http://offside.lucianoferreiradev.com/>**

O deploy do frontend foi realizado em uma VPS da Hostinger, utilizando
**Nginx** para servir os arquivos estáticos gerados pelo build de
produção do Vite. O domínio utiliza um subdomínio dedicado ao projeto.

Para gerar uma nova versão de produção:

``` bash
npm run build
```

Depois, publique o conteúdo da pasta `dist/` no diretório configurado
para o site no servidor.

### Próxima fase --- Backend e evolução para Full Stack

A próxima etapa do projeto será desenvolver o backend e integrar a
aplicação a uma estrutura persistente de dados. O objetivo é transformar
o OffsideCheck em uma aplicação **Full Stack**, com recursos como:

-   [ ] Criar uma API backend para atender o frontend.
-   [ ] Implementar cadastro de usuários e autenticação.
-   [ ] Persistir os dados das análises realizadas.
-   [ ] Permitir que cada usuário consulte e gerencie seu histórico de
    análises.
-   [ ] Definir e integrar o banco de dados.
-   [ ] Implementar validações, tratamento de erros e testes da API.

A tecnologia do backend e o banco de dados serão definidos durante o
planejamento dessa fase.

### Como executar localmente

**Pré-requisitos**

-   Node.js (versão 22 ou compatível)
-   npm

**Instalação**

``` bash
git clone https://github.com/LucianoSF1992/OffsideCheck.git
cd OffsideCheck
npm install
```

**Ambiente de desenvolvimento**

``` bash
npm run dev
```

O Vite exibirá no terminal o endereço local para abrir a aplicação no
navegador (normalmente `http://localhost:5173`).

**Acesso por outro dispositivo na mesma rede**

Para testar a aplicação em um celular conectado à mesma rede Wi-Fi do
computador, inicie o servidor expondo-o na rede local:

``` bash
npm run dev -- --host 0.0.0.0
```

Depois, acesse pelo navegador do celular o endereço informado ou o IP
local do computador seguido da porta `5173` (por exemplo,
`http://192.168.0.100:5173`). O IP é apenas ilustrativo. Talvez seja
necessário liberar a porta no firewall.

**Build de produção**

``` bash
npm run build
```

**Verificação de código**

``` bash
npm run lint
```

### Fluxo de análise

1.  **Carregar a jogada:** selecione a imagem ou o vídeo que deseja
    analisar.
2.  **Ajustar as referências:** abra a calibração e posicione os pontos
    e eixos auxiliares de acordo com a perspectiva do campo.
3.  **Marcar jogadores e bola:** identifique manualmente os jogadores
    relevantes e a posição da bola no instante do passe.
4.  **Calcular a linha:** utilize a ferramenta de análise para projetar
    a linha de referência e consultar o resultado apresentado abaixo da
    imagem.

A linha projetada é limitada ao trecho entre as referências das linhas
laterais. A calibração e as marcações são manuais; portanto, o resultado
depende da perspectiva da câmera e da precisão dos pontos escolhidos.

### Interpretação do resultado e Regra 11

O resultado apresentado pelo sistema indica uma estimativa da
**posição** do atacante em relação à linha de referência no momento
analisado. Estar em posição de impedimento, por si só, não constitui uma
infração: também é necessário avaliar a participação ativa do jogador na
jogada e as condições previstas na Regra 11 das Leis do Jogo.

O OffsideCheck não determina se houve uma infração oficial, não
substitui a avaliação humana e não realiza uma decisão de arbitragem. A
análise deve ser interpretada como apoio visual.

Referência: [IFAB --- Laws of the Game: Law 11 ---
Offside](https://www.theifab.com/laws/latest/offside/).

### Roadmap

1.  [x] Estrutura inicial e interface principal.
2.  [x] Carregamento e visualização de imagens e vídeos.
3.  [x] Calibração manual da perspectiva com eixos auxiliares.
4.  [x] Marcação manual de jogadores e bola.
5.  [x] Cálculo e projeção visual da linha de impedimento.
6.  [x] Exibição do resultado geral e dos vereditos individuais.
7.  [x] Instruções de uso e resultado abaixo da imagem.
8.  [x] Primeiros ajustes responsivos para telas menores.
9.  [ ] Aprimorar a precisão, validações e experiência mobile.
10. [ ] Investigar detecção automática assistida por visão
    computacional.
11. [ ] Ampliar a cobertura de testes e a documentação
    técnica.`\n12`{=tex}. \[ \] Desenvolver o backend e a API para
    integração com o frontend.`\n13`{=tex}. \[ \] Implementar cadastro,
    autenticação de usuários e armazenamento persistente das
    análises.`\n14`{=tex}. \[ \] Disponibilizar histórico individual de
    análises e evoluir a aplicação para Full Stack.

### Autor

**Luciano Silva Ferreira**

-   Portfólio:
    [lucianoferreiradev.com](https://www.lucianoferreiradev.com/)
-   GitHub: [@LucianoSF1992](https://github.com/LucianoSF1992)

------------------------------------------------------------------------

## 🇺🇸 English

### About the project

**OffsideCheck** is a personal project under development that provides
visual tools to support the analysis of potential offside situations in
football (soccer).

The application allows users to upload an image or video of a play,
manually adjust geometric references for the pitch perspective, mark
players and the ball, and project a reference line to support the
assessment of attackers' positions.

The analysis is based on manual markings. Its result is a visual
estimate and depends on image quality, calibration and the accuracy of
the points selected by the user.

OffsideCheck is a visual and educational support tool. It does not
replace referees' judgment or provide an official decision.

### Current status --- v0.7.5

**Implemented features**

-   [x] User interface built with React, TypeScript and Vite.
-   [x] Image and video upload and preview.
-   [x] Manual pitch-perspective calibration using auxiliary axes.
-   [x] Shared reference point and adjustable axis points.
-   [x] Calibration reset option.
-   [x] Manual marking of players and the ball.
-   [x] Visual calculation and projection of the offside reference line
    based on calibration and user markings.
-   [x] Restriction of the projected line to the segment defined by the
    pitch sidelines.
-   [x] Overall result and individual verdicts for attackers.
-   [x] Usage instructions and analysis result displayed below the
    image.
-   [x] Responsive layout adjustments for smaller screens.

**In progress / planned**

-   [ ] Improve geometric accuracy and analysis validation.
-   [ ] Add automated tests.
-   [ ] Improve the mobile experience, especially touch interactions.
-   [ ] Evaluate optional computer-vision-assisted automatic detection
    while retaining manual review and correction.

### Tech stack

  -----------------------------------------------------------------------
  Technology                          Purpose
  ----------------------------------- -----------------------------------
  React                               User interface

  TypeScript                          Static typing and code organization

  Vite                                Development environment and build
                                      tooling

  ESLint                              Static analysis and code
                                      consistency

  SVG / CSS                           Drawing and interaction with axes,
                                      points and analysis lines
  -----------------------------------------------------------------------

### Deployment

The current frontend version is deployed and available at:

**<http://offside.lucianoferreiradev.com/>**

The frontend is deployed on a Hostinger VPS, using **Nginx** to serve
the static files generated by the Vite production build. The project
uses a dedicated subdomain.

To generate a new production build:

``` bash
npm run build
```

Then publish the contents of the `dist/` folder to the directory
configured for the website on the server.

### Next phase --- Backend and Full Stack development

The next project phase is to build the backend and integrate the
application with persistent data storage. The goal is to evolve
OffsideCheck into a **Full Stack** application, with features such as:

-   [ ] Build a backend API for the frontend.
-   [ ] Implement user registration and authentication.
-   [ ] Persist data from completed analyses.
-   [ ] Allow each user to view and manage their analysis history.
-   [ ] Choose and integrate a database.
-   [ ] Implement API validation, error handling and automated tests.

The backend technology and database will be defined during the planning
of this phase.

### Run locally

**Requirements**

-   Node.js (version 22 or compatible)
-   npm

**Install**

``` bash
git clone https://github.com/LucianoSF1992/OffsideCheck.git
cd OffsideCheck
npm install
```

**Start the development server**

``` bash
npm run dev
```

Vite will print the local URL in the terminal (usually
`http://localhost:5173`).

**Access from another device on the same network**

To test the application on a phone connected to the same Wi-Fi network
as your computer, start the development server with network access
enabled:

``` bash
npm run dev -- --host 0.0.0.0
```

Then open the address shown in the terminal, or the computer's local IP
followed by port `5173` (for example, `http://192.168.0.100:5173`). The
IP is illustrative. You may need to allow the port through your
firewall.

**Production build**

``` bash
npm run build
```

**Lint**

``` bash
npm run lint
```

### Analysis workflow

1.  **Load the play:** select the image or video to analyze.
2.  **Adjust the references:** open the calibration controls and
    position the points and auxiliary axes according to the pitch
    perspective.
3.  **Mark players and the ball:** manually identify the relevant
    players and the ball position at the moment the pass is made.
4.  **Calculate the line:** use the analysis tool to project the
    reference line and review the result displayed below the image.

The projected line is restricted to the segment between the
pitch-sideline references. Calibration and markings are manual, so the
result depends on camera perspective and the accuracy of the selected
points.

### Understanding the result and Law 11

The result displayed by the application is an estimate of the attacker's
**position** relative to the reference line at the analyzed moment.
Being in an offside position is not, by itself, an offence. Active
involvement in play and the conditions defined in Law 11 must also be
assessed.

OffsideCheck does not determine whether an official offence occurred,
replace human judgment or make refereeing decisions. Its output should
be interpreted as visual support only.

Reference: [IFAB --- Laws of the Game: Law 11 ---
Offside](https://www.theifab.com/laws/latest/offside/).

### Roadmap

1.  [x] Initial frontend structure and main interface.
2.  [x] Image and video upload and preview.
3.  [x] Manual perspective calibration using auxiliary axes.
4.  [x] Manual marking of players and the ball.
5.  [x] Visual calculation and projection of the offside line.
6.  [x] Overall result and individual verdicts.
7.  [x] Usage instructions and result below the image.
8.  [x] Initial responsive adjustments for smaller screens.
9.  [ ] Improve accuracy, validation and mobile usability.
10. [ ] Explore computer-vision-assisted automatic detection.
11. [ ] Expand test coverage and technical documentation.`\n12`{=tex}.
    \[ \] Develop the backend and API for frontend
    integration.`\n13`{=tex}. \[ \] Implement user registration,
    authentication and persistent analysis storage.`\n14`{=tex}. \[ \]
    Provide individual analysis history and evolve the application into
    a Full Stack product.

### Author

**Luciano Silva Ferreira**

-   Portfolio:
    [lucianoferreiradev.com](https://www.lucianoferreiradev.com/)
-   GitHub: [@LucianoSF1992](https://github.com/LucianoSF1992)

------------------------------------------------------------------------

## License

No license has been added yet. Until a license is chosen, all rights are
reserved by the author.
