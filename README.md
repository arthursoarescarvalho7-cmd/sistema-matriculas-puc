<!-- Adaptado a partir do template oficial do Prof. Dr. João Paulo Carneiro Aramuni -->

---

# 🎓 Sistema de Matrículas Universitário (SGA Matrículas) 👨‍💻

> [!NOTE]
> Informatização completa do processo de matrículas semestrais de uma universidade, conectando **Alunos, Professores, Secretaria Acadêmica e Sistema de Cobranças** com autenticação e persistência em nuvem via **Supabase**.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Este <b>README.md</b> documenta o <b>Sistema de Matrículas Universitário</b>, desenvolvido no contexto do <b>Laboratório 03</b> da disciplina de <i>Desenvolvimento de Interfaces Web (DIW)</i> do curso de <b>Engenharia de Software da PUC Minas</b>, sob orientação do <a href="https://github.com/joaopauloaramuni">Prof. Dr. João Paulo Aramuni</a>. A aplicação permite que a <b>Secretaria</b> gere currículos semestrais, cadastre cursos, disciplinas, professores e alunos; que os <b>Alunos</b> realizem e cancelem matrículas (até 4 disciplinas obrigatórias como 1ª opção e 2 optativas alternativas) durante o período vigente, notificando automaticamente o <b>Sistema de Cobranças</b>; e que os <b>Professores</b> consultem os alunos inscritos em cada disciplina.
      </div>
    </td>
    <td>
      <div>
        <img src="https://joaopauloaramuni.github.io/image/cc-puc.jpg" alt="Logo PUC Minas" width="120px"/>
      </div>
    </td>
  </tr> 
</table>

---

## 🚧 Status do Projeto

[![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge)](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
[![Licença](https://img.shields.io/badge/Licença-MIT-007ec6?style=for-the-badge)](#licença)

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Histórias de Usuário (Modelo de Análise)](#-histórias-de-usuário-modelo-de-análise)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Diagramas UML (Casos de Uso, Classes e Entidades)](#diagramas-uml-casos-de-uso-classes-e-entidades)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente e Configuração do Supabase](#-variáveis-de-ambiente-e-configuração-do-supabase)
  - [Inicialização do Banco de Dados (PostgreSQL / Supabase)](#-inicialização-do-banco-de-dados-postgresql--supabase)
  - [Como Executar a Aplicação](#-como-executar-a-aplicação)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 🌐 **Demo Online:** [Acesse a Aplicação Web (Vercel / GitHub Pages)](https://seu-projeto-matriculas.vercel.app)
  > 💻 **Descrição:** Aplicação web responsiva hospedada em ambiente estático conectada ao Supabase Cloud.
* 📖 **Repositório da Disciplina:** [DIW - Prof. João Paulo Aramuni](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web)
  > 📚 **Descrição:** Enunciados, templates e materiais de apoio da disciplina de Desenvolvimento de Interfaces Web.

---

## 📝 Sobre o Projeto

O **Sistema de Matrículas Universitário** foi projetado para substituir processos manuais de inscrição semestral por uma plataforma web centralizada, segura e responsiva.

- **Por que ele existe:** Universidades precisam coordenar ofertas de disciplinas, limites de vagas por turma, prazos de matrícula e integração financeira sem inconsistências.
- **Qual problema ele resolve:** Garante o cumprimento automático das regras acadêmicas:
  1. Limite máximo de **4 disciplinas como 1ª opção (obrigatórias)** e **2 disciplinas alternativas (optativas)** por aluno;
  2. Ativação condicionada a um quórum mínimo de **3 alunos matriculados** ao término do período (caso contrário, a disciplina é **cancelada**);
  3. Encerramento automático das inscrições ao atingir o teto de **60 alunos** por disciplina;
  4. Notificação imediata ao **Sistema de Cobranças** a cada alteração na grade do aluno.
- **Contexto:** Projeto acadêmico desenvolvido para o **Laboratório 03 (15 pontos)** da disciplina de **Desenvolvimento de Interfaces Web (DIW)** — Curso de Engenharia de Software, PUC Minas.

---

## 📋 Histórias de Usuário (Modelo de Análise)

Conforme exigido no processo de desenvolvimento do Laboratório 03, abaixo estão descritas as Histórias de Usuário que orientaram a modelagem UML e a implementação:

| ID | Ator | História de Usuário | Critérios de Aceitação |
| :--- | :--- | :--- | :--- |
| **US01** | **Usuário (Geral)** | Como **usuário do sistema**, quero realizar login com e-mail e senha para acessar as funcionalidades correspondentes ao meu perfil. | Autenticação validada via **Supabase Auth** com redirecionamento para o painel de Aluno, Professor ou Secretaria. |
| **US02** | **Secretaria** | Como **secretaria da universidade**, quero cadastrar cursos (com nome e créditos) e gerar o currículo de disciplinas do semestre vinculando professores. | Permitir criação de cursos, disciplinas, atribuição de docente e abertura/encerramento do período de matrículas. |
| **US03** | **Aluno** | Como **aluno**, quero me matricular em até 4 disciplinas como 1ª opção (obrigatórias) e até 2 como alternativas (optativas) durante o período aberto. | Bloquear matrículas fora do período, acima do limite de 4+2 ou em turmas lotadas (60 alunos). |
| **US04** | **Aluno** | Como **aluno**, quero cancelar matrículas efetuadas anteriormente enquanto o período de matrículas estiver vigente. | Liberar a vaga na disciplina, recalcular o status da turma e atualizar o valor de cobrança. |
| **US05** | **Sistema / Cobranças** | Como **sistema de matrículas**, quero notificar o sistema de cobranças sempre que um aluno confirmar ou alterar suas inscrições no semestre. | Registrar payload financeiro com lista de disciplinas, créditos e valor semestral total. |
| **US06** | **Professor** | Como **professor**, quero acessar o sistema e visualizar a relação de alunos matriculados em cada disciplina. | Exibir matrícula, nome, e-mail e modalidade (Obrigatória/Optativa) dos inscritos por disciplina. |
| **US07** | **Secretaria / Sistema** | Como **sistema acadêmico**, quero ativar disciplinas com 3 ou mais alunos e cancelar aquelas com menos de 3 inscritos ao fim do período. | Status atualizado dinamicamente (`AGUARDANDO_QUORUM`, `ATIVA`, `ENCERRADA`, `CANCELADA`). |

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação Segura via Supabase Auth:** Cadastro de novos perfis (`ALUNO`, `PROFESSOR`, `SECRETARIA`) e login com validação de senha.
- 🎓 **Portal do Aluno:**
  - Visualização da oferta de disciplinas com filtro em tempo real, barra de ocupação (0 a 60 vagas) e status de quórum;
  - Matrícula diferenciada entre **1ª Opção (Obrigatória - máx. 4)** e **Alternativa (Optativa - máx. 2)**;
  - Cancelamento de matrículas dentro do prazo oficial;
  - Painel de **Notificações ao Sistema de Cobranças** atualizado a cada movimentação.
- 👨‍🏫 **Portal do Professor:**
  - Listagem das disciplinas ofertadas no semestre com contador de inscritos;
  - Consulta detalhada dos alunos matriculados por turma.
- 🏛️ **Portal da Secretaria:**
  - Cadastro de cursos (código, nome e total de créditos);
  - Geração do currículo semestral com cadastro de disciplinas, créditos, valor e docente responsável;
  - Controle de **Abertura e Encerramento do Período de Matrículas**, executando o cancelamento automático de disciplinas com menos de 3 alunos.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Estrutura:** HTML5 Semântico
* **Estilização:** CSS3 Customizado + **Bootstrap 5.3** & **Bootstrap Icons**
* **Lógica e Arquitetura:** JavaScript ES6+ Modular (`type="module"`)

### 🖥️ Back-end as a Service (BaaS)

* **Banco de Dados:** PostgreSQL (hospedado no **Supabase**) com Triggers PL/pgSQL e Row Level Security (RLS)
* **Autenticação:** **Supabase Auth** (`@supabase/supabase-js` v2)

---

## 🏗 Arquitetura

O sistema adota uma **Arquitetura em Camadas no Front-end (MVC / Service-Repository Pattern)** comunicando-se diretamente com o **Supabase (PostgreSQL + Auth)**:

1. **Camada de Visão (`index.html`, `dashboard.html`, `css/styles.css`):** Interfaces responsivas construídas com Bootstrap 5, adaptadas dinamicamente ao perfil autenticado.
2. **Camada de Controle (`js/controllers/`):** `authController.js` e `dashboardController.js` gerenciam eventos da DOM, validações de formulário e atualização reativa das tabelas.
3. **Camada de Domínio (`js/models/entities.js`):** Implementa as classes alinhadas ao Diagrama de Classes UML (`Usuario`, `Aluno`, `Professor`, `Secretaria`, `Curso`, `Disciplina`, `Matricula` e `SistemaCobranca`).
4. **Camada de Serviço (`js/services/supabaseService.js`):** Encapsula todas as chamadas ao cliente `supabase-js` (autenticação, queries relacionais e notificações de cobrança), contando ainda com um **fallback automático em `localStorage`** caso o projeto seja aberto localmente antes da inserção das chaves do Supabase.

### Diagramas UML (Casos de Uso, Classes e Entidades)

```mermaid
classDiagram
    class Usuario {
        +UUID id
        +String nome
        +String email
        +String tipoUsuario
        +String matriculaRegistro
        +validarPerfil()
    }
    class Aluno {
        +int limiteObrigatorias = 4
        +int limiteOptativas = 2
        +podeMatricular()
    }
    class Professor
    class Secretaria
    class Curso {
        +UUID id
        +String codigo
        +String nome
        +int totalCreditos
    }
    class Disciplina {
        +UUID id
        +String codigo
        +String nome
        +int creditos
        +Decimal valorSemestral
        +int minAlunos = 3
        +int maxAlunos = 60
        +String status
        +temVagasDisponiveis()
        +atingiuQuorumMinimo()
    }
    class Matricula {
        +UUID id
        +String semestre
        +String tipoOpcao
        +String status
        +Date dataMatricula
    }
    class SistemaCobranca {
        +gerarNotificacaoCobranca()
    }

    Usuario <|-- Aluno
    Usuario <|-- Professor
    Usuario <|-- Secretaria
    Curso "1" *-- "1..*" Disciplina : compõe
    Professor "0..1" -- "0..*" Disciplina : ministra
    Aluno "1" -- "0..6" Matricula : realiza
    Disciplina "1" -- "0..60" Matricula : possui
    Matricula ..> SistemaCobranca : notifica
```

---

## 🔧 Instalação e Execução

### Pré-requisitos

* Navegador web moderno (Chrome, Edge, Firefox)
* Conta gratuita no [Supabase](https://supabase.com/) (para persistência em nuvem)
* **VS Code** com a extensão **Live Server** (ou `npx serve` / Python `http.server`) para servir módulos ES6 (`type="module"`) via HTTP.

---

### 🔑 Variáveis de Ambiente e Configuração do Supabase

1. Crie um novo projeto no **Supabase Dashboard**.
2. Acesse **Project Settings > API** e copie a **Project URL** e a **anon public key**.
3. Abra o arquivo `js/config.js` e preencha suas credenciais (utilize `.env.example` como referência):

```javascript
export const SUPABASE_CONFIG = {
    url: 'https://SEU-PROJETO.supabase.co',
    anonKey: 'SUA-CHAVE-ANON-PUBLICA-AQUI'
};
```

> **Nota:** Enquanto `js/config.js` mantiver os valores padrão, o sistema operará automaticamente em **Modo de Demonstração Local** com usuários pré-cadastrados (`aluno@pucminas.br`, `professor@pucminas.br`, `secretaria@pucminas.br`, senha `123`) para avaliação imediata da interface.

---

### 💾 Inicialização do Banco de Dados (PostgreSQL / Supabase)

1. No painel do seu projeto no Supabase, abra o menu **SQL Editor**.
2. Copie todo o conteúdo do arquivo [`sql/schema.sql`](./sql/schema.sql).
3. Cole no editor e clique em **Run**. Isso criará:
   - As tabelas `perfis`, `cursos`, `periodos_matricula`, `disciplinas`, `matriculas` e `notificacoes_cobranca`;
   - A trigger `trg_atualizar_status_disciplina` que controla automaticamente o quórum mínimo (3 alunos) e máximo (60 alunos);
   - As políticas de **Row Level Security (RLS)** e os dados iniciais de cursos e disciplinas.
4. *(Opcional)* Em **Authentication > Providers > Email**, desative a opção *Confirm email* para agilizar testes de cadastro durante a apresentação.

---

### ⚡ Como Executar a Aplicação

1. **Clone o repositório:**
```bash
git clone https://github.com/seu-usuario/sistema-matriculas-puc.git
cd sistema-matriculas-puc
```

2. **Inicie um servidor local na raiz do projeto:**
   - **Opção A (VS Code):** Clique com o botão direito em `index.html` e selecione **"Open with Live Server"**.
   - **Opção B (Node.js):**
     ```bash
     npx serve .
     ```
   - **Opção C (Python):**
     ```bash
     python -m http.server 5500
     ```

3. Acesse `http://localhost:5500` no navegador.

---

## 🚀 Deploy

Por utilizar HTML5, CSS3, JavaScript modular e Supabase (BaaS), o projeto não exige servidor back-end dedicado e pode ser publicado gratuitamente em segundos:

1. Faça *push* do repositório para o **GitHub**.
2. Importe o repositório na **Vercel**, **Netlify** ou **GitHub Pages**.
3. Configure o diretório raiz como `.` (raiz do projeto) e finalize o deploy.

---

## 📂 Estrutura de Pastas

```text
.
├── .env.example                     # 🧩 Modelo de variáveis de configuração do Supabase
├── .gitignore                       # 🧹 Arquivos ignorados pelo Git
├── LICENSE                          # ⚖️ Licença MIT
├── README.md                        # 📘 Documentação completa do projeto (Template DIW)
├── index.html                       # 🔐 Tela de Login e Cadastro (Supabase Auth)
├── dashboard.html                   # 🖥️ Painel principal (Visões Aluno, Professor e Secretaria)
│
├── /css
│   └── styles.css                   # 🎨 Estilos customizados e identidade visual PUC Minas
│
├── /js
│   ├── config.js                    # ⚙️ URL e Chave Anon do Supabase
│   ├── /models
│   │   └── entities.js              # 🧬 Classes de domínio (alinhadas ao Diagrama UML)
│   ├── /services
│   │   └── supabaseService.js       # 🔌 Integração com Supabase Auth, PostgreSQL e Cobranças
│   └── /controllers
│       ├── authController.js        # 🎮 Lógica da tela de login e cadastro
│       └── dashboardController.js   # 🎮 Lógica das telas de Aluno, Professor e Secretaria
│
└── /sql
    └── schema.sql                   # 💾 Script DDL/DML PostgreSQL, Triggers e RLS para Supabase
```

---

## 🎥 Demonstração

### 🌐 Aplicação Web

| Tela de Login (Supabase Auth) | Painel do Aluno (Matrícula & Cobrança) |
| :---: | :---: |
| *Autenticação unificada para Aluno, Professor e Secretaria* | *Seleção de 4 obrigatórias + 2 optativas com cálculo financeiro* |
| **Painel do Professor** | **Painel da Secretaria** |
| *Consulta de alunos matriculados por disciplina* | *Cadastro de cursos/disciplinas e encerramento de período* |

---

## 🧪 Testes

Cenários de validação funcional recomendados para apresentação do Laboratório 03:

1. **Teste de Limite de Disciplinas (Aluno):** Tentar matricular-se em uma 5ª disciplina obrigatória ou 3ª optativa — o sistema bloqueia e exibe alerta explicativo.
2. **Teste de Quórum Mínimo (3 alunos):** Matricular 3 alunos distintos em uma disciplina e observar a mudança automática do status de `AGUARDANDO QUORUM` para `ATIVA`.
3. **Teste de Encerramento de Período (Secretaria):** Clicar em *"Encerrar Período & Validar Quórum"* e verificar que disciplinas com menos de 3 alunos passam para `CANCELADA`.
4. **Teste de Notificação de Cobrança:** Confirmar ou cancelar uma matrícula e validar o registro gerado no card *"Notificações ao Sistema de Cobranças"*.

---

## 🔗 Documentações utilizadas

* 📖 **Bootstrap 5:** [Documentação Oficial do Bootstrap 5.3](https://getbootstrap.com/docs/5.3/getting-started/introduction/)
* 📖 **Supabase:** [Documentação Oficial do Supabase](https://supabase.com/docs)
* 📖 **Supabase JS Client:** [Referência da Biblioteca `supabase-js`](https://supabase.com/docs/reference/javascript/introduction)
* 📖 **Supabase Auth:** [Autenticação com Supabase Auth](https://supabase.com/docs/guides/auth)
* 📖 **Template README:** [Repositório DIW - Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web)

---

## 👥 Autores

| 👤 Nome | 🖼️ Foto | :octocat: GitHub | 💼 LinkedIn | 📤 Gmail |
|---------|----------|-----------------|-------------|-----------|
| Aluno Desenvolvedor | <div align="center"><img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" width="70px" height="70px"></div> | <div align="center"><a href="https://github.com/"><img src="https://joaopauloaramuni.github.io/image/github6.png" width="50px" height="50px"></a></div> | <div align="center"><a href="https://www.linkedin.com/"><img src="https://joaopauloaramuni.github.io/image/linkedin2.png" width="50px" height="50px"></a></div> | <div align="center"><a href="mailto:aluno@pucminas.br"><img src="https://joaopauloaramuni.github.io/image/gmail3.png" width="50px" height="50px"></a></div> |

---

## 🤝 Contribuição

1. Faça um `fork` do projeto.
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`).
3. Commit suas mudanças (`git commit -m 'feat: Adiciona nova funcionalidade'`).
4. Faça o `push` para a branch (`git push origin feature/nova-funcionalidade`).
5. Abra um **Pull Request (PR)**.

---

## 🙏 Agradecimentos

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/) - Pelo apoio institucional, estrutura acadêmica e fomento às boas práticas de engenharia de software.
* [**Prof. Dr. João Paulo Carneiro Aramuni**](https://github.com/joaopauloaramuni) - Pela orientação na disciplina de **Desenvolvimento de Interfaces Web (DIW)** e disponibilização dos templates e materiais de apoio.

---

## 📄 Licença

Este projeto é distribuído sob a **[Licença MIT](./LICENSE)**.

---
