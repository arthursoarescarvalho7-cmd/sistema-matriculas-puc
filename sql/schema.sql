-- ============================================================================
-- SCHEMA DO BANCO DE DADOS - SISTEMA DE MATRÍCULAS UNIVERSITÁRIO (SUPABASE)
-- Disciplina: Desenvolvimento de Interfaces Web (DIW) - PUC Minas
-- ============================================================================

-- Habilita extensão para geração de UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela de Perfis de Usuários (vinculada ao Supabase Auth)
CREATE TABLE IF NOT EXISTS public.perfis (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    tipo_usuario VARCHAR(20) NOT NULL CHECK (tipo_usuario IN ('ALUNO', 'PROFESSOR', 'SECRETARIA')),
    matricula_registro VARCHAR(30) UNIQUE NOT NULL,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela de Cursos
CREATE TABLE IF NOT EXISTS public.cursos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nome VARCHAR(150) NOT NULL,
    total_creditos INTEGER NOT NULL CHECK (total_creditos > 0),
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabela de Períodos de Matrícula
CREATE TABLE IF NOT EXISTS public.periodos_matricula (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    semestre VARCHAR(10) UNIQUE NOT NULL, -- Ex: '2026/2'
    data_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
    aberto BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabela de Disciplinas
CREATE TABLE IF NOT EXISTS public.disciplinas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nome VARCHAR(150) NOT NULL,
    creditos INTEGER NOT NULL CHECK (creditos > 0),
    valor_semestral NUMERIC(10, 2) NOT NULL DEFAULT 450.00,
    curso_id UUID NOT NULL REFERENCES public.cursos(id) ON DELETE CASCADE,
    professor_id UUID REFERENCES public.perfis(id) ON DELETE SET NULL,
    semestre VARCHAR(10) NOT NULL DEFAULT '2026/2',
    min_alunos INTEGER NOT NULL DEFAULT 3,
    max_alunos INTEGER NOT NULL DEFAULT 60,
    status VARCHAR(25) NOT NULL DEFAULT 'AGUARDANDO_QUORUM'
        CHECK (status IN ('AGUARDANDO_QUORUM', 'ATIVA', 'CANCELADA', 'ENCERRADA')),
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabela de Matrículas
CREATE TABLE IF NOT EXISTS public.matriculas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aluno_id UUID NOT NULL REFERENCES public.perfis(id) ON DELETE CASCADE,
    disciplina_id UUID NOT NULL REFERENCES public.disciplinas(id) ON DELETE CASCADE,
    semestre VARCHAR(10) NOT NULL DEFAULT '2026/2',
    tipo_opcao VARCHAR(20) NOT NULL CHECK (tipo_opcao IN ('OBRIGATORIA', 'OPTATIVA')),
    status VARCHAR(20) NOT NULL DEFAULT 'MATRICULADO' CHECK (status IN ('MATRICULADO', 'CANCELADA')),
    data_matricula TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(aluno_id, disciplina_id, semestre)
);

-- 6. Tabela de Notificações ao Sistema de Cobranças
CREATE TABLE IF NOT EXISTS public.notificacoes_cobranca (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aluno_id UUID NOT NULL REFERENCES public.perfis(id) ON DELETE CASCADE,
    semestre VARCHAR(10) NOT NULL,
    disciplinas_resumo JSONB NOT NULL,
    valor_total NUMERIC(10, 2) NOT NULL,
    status_envio VARCHAR(30) NOT NULL DEFAULT 'NOTIFICADO_COBRANCA',
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- FUNÇÕES E TRIGGERS DE REGRAS DE NEGÓCIO
-- ============================================================================

-- Regra de negócio:
-- Mínimo de 3 alunos para ficar ATIVA (abaixo disso: AGUARDANDO_QUORUM ou CANCELADA no encerramento)
-- Máximo de 60 alunos: ao atingir 60, status passa para ENCERRADA (inscrições encerradas)
CREATE OR REPLACE FUNCTION public.atualizar_status_disciplina()
RETURNS TRIGGER AS $$
DECLARE
    v_disciplina_id UUID;
    v_total_inscritos INTEGER;
    v_min INTEGER;
    v_max INTEGER;
    v_status_atual VARCHAR(25);
BEGIN
    v_disciplina_id := COALESCE(NEW.disciplina_id, OLD.disciplina_id);

    SELECT COUNT(*) INTO v_total_inscritos
    FROM public.matriculas
    WHERE disciplina_id = v_disciplina_id AND status = 'MATRICULADO';

    SELECT min_alunos, max_alunos, status INTO v_min, v_max, v_status_atual
    FROM public.disciplinas
    WHERE id = v_disciplina_id;

    IF v_status_atual <> 'CANCELADA' THEN
        IF v_total_inscritos >= v_max THEN
            UPDATE public.disciplinas SET status = 'ENCERRADA' WHERE id = v_disciplina_id;
        ELSIF v_total_inscritos >= v_min THEN
            UPDATE public.disciplinas SET status = 'ATIVA' WHERE id = v_disciplina_id;
        ELSE
            UPDATE public.disciplinas SET status = 'AGUARDANDO_QUORUM' WHERE id = v_disciplina_id;
        END IF;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_atualizar_status_disciplina ON public.matriculas;
CREATE TRIGGER trg_atualizar_status_disciplina
AFTER INSERT OR UPDATE OR DELETE ON public.matriculas
FOR EACH ROW EXECUTE FUNCTION public.atualizar_status_disciplina();

-- ============================================================================
-- POLÍTICAS DE SEGURANÇA (ROW LEVEL SECURITY - RLS)
-- ============================================================================
ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.periodos_matricula ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matriculas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificacoes_cobranca ENABLE ROW LEVEL SECURITY;

-- Políticas permissivas para usuários autenticados (protótipo acadêmico)
CREATE POLICY "Leitura pública perfis autenticados" ON public.perfis
    FOR SELECT TO authenticated USING (true);
CREATE POLICY "Inserção próprio perfil" ON public.perfis
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Atualização próprio perfil" ON public.perfis
    FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE POLICY "Acesso cursos autenticados" ON public.cursos
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso periodos autenticados" ON public.periodos_matricula
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso disciplinas autenticados" ON public.disciplinas
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso matriculas autenticados" ON public.matriculas
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso cobrancas autenticados" ON public.notificacoes_cobranca
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- DADOS INICIAIS (SEED) PARA TESTES RÁPIDOS
-- ============================================================================
INSERT INTO public.periodos_matricula (semestre, data_inicio, data_fim, aberto)
VALUES ('2026/2', NOW() - INTERVAL '2 days', NOW() + INTERVAL '15 days', TRUE)
ON CONFLICT (semestre) DO NOTHING;

INSERT INTO public.cursos (codigo, nome, total_creditos)
VALUES
    ('ESW-PUC', 'Engenharia de Software', 240),
    ('CCO-PUC', 'Ciência da Computação', 220)
ON CONFLICT (codigo) DO NOTHING;

-- Inserir disciplinas iniciais vinculadas ao curso de Engenharia de Software
INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'DIW-001', 'Desenvolvimento de Interfaces Web', 4, 520.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'AED-002', 'Algoritmos e Estruturas de Dados II', 4, 520.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'ESW-003', 'Engenharia de Requisitos', 4, 490.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'BD-004', 'Banco de Dados Relacionais', 4, 510.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'IA-005', 'Introdução à Inteligência Artificial (Optativa)', 2, 320.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.disciplinas (codigo, nome, creditos, valor_semestral, curso_id, semestre, status)
SELECT 'UX-006', 'Design de Experiência do Usuário (Optativa)', 2, 300.00, id, '2026/2', 'AGUARDANDO_QUORUM'
FROM public.cursos WHERE codigo = 'ESW-PUC'
ON CONFLICT (codigo) DO NOTHING;
