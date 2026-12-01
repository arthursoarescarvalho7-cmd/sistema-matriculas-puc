import { SUPABASE_CONFIG, isSupabaseConfigured } from '../config.js';
import { SistemaCobranca } from '../models/entities.js';

class SupabaseService {
    constructor() {
        this.useCloud = isSupabaseConfigured() && typeof window.supabase !== 'undefined';
        this.client = null;

        if (this.useCloud) {
            this.client = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        } else {
            this._initLocalFallback();
        }
    }

    /**
     * Inicializa armazenamento local caso o usuário abra o projeto antes de inserir chaves do Supabase.
     * Garante que o protótipo seja 100% testável imediatamente e migre para Supabase assim que configurado.
     */
    _initLocalFallback() {
        if (!localStorage.getItem('puc_matricula_db')) {
            const initialData = {
                users: [
                    {
                        id: 'sec-001',
                        nome: 'Secretaria Acadêmica PUC',
                        email: 'secretaria@pucminas.br',
                        senha: '123',
                        tipo_usuario: 'SECRETARIA',
                        matricula_registro: 'SEC202601'
                    },
                    {
                        id: 'prof-001',
                        nome: 'Prof. Dr. João Paulo Aramuni',
                        email: 'professor@pucminas.br',
                        senha: '123',
                        tipo_usuario: 'PROFESSOR',
                        matricula_registro: 'PROF202601'
                    },
                    {
                        id: 'alu-001',
                        nome: 'Lucas Almeida (Aluno)',
                        email: 'aluno@pucminas.br',
                        senha: '123',
                        tipo_usuario: 'ALUNO',
                        matricula_registro: '20261001'
                    },
                    {
                        id: 'alu-002',
                        nome: 'Mariana Costa (Aluna)',
                        email: 'mariana@pucminas.br',
                        senha: '123',
                        tipo_usuario: 'ALUNO',
                        matricula_registro: '20261002'
                    },
                    {
                        id: 'alu-003',
                        nome: 'Rafael Mendes (Aluno)',
                        email: 'rafael@pucminas.br',
                        senha: '123',
                        tipo_usuario: 'ALUNO',
                        matricula_registro: '20261003'
                    }
                ],
                cursos: [
                    { id: 'c-1', codigo: 'ESW-PUC', nome: 'Engenharia de Software', total_creditos: 240 },
                    { id: 'c-2', codigo: 'CCO-PUC', nome: 'Ciência da Computação', total_creditos: 220 }
                ],
                periodos: [
                    {
                        id: 'p-1',
                        semestre: '2026/2',
                        data_inicio: '2026-07-01',
                        data_fim: '2026-07-20',
                        aberto: true
                    }
                ],
                disciplinas: [
                    {
                        id: 'd-1',
                        codigo: 'DIW-001',
                        nome: 'Desenvolvimento de Interfaces Web',
                        creditos: 4,
                        valor_semestral: 520.0,
                        curso_id: 'c-1',
                        professor_id: 'prof-001',
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    },
                    {
                        id: 'd-2',
                        codigo: 'AED-002',
                        nome: 'Algoritmos e Estruturas de Dados II',
                        creditos: 4,
                        valor_semestral: 520.0,
                        curso_id: 'c-1',
                        professor_id: 'prof-001',
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    },
                    {
                        id: 'd-3',
                        codigo: 'ESW-003',
                        nome: 'Engenharia de Requisitos',
                        creditos: 4,
                        valor_semestral: 490.0,
                        curso_id: 'c-1',
                        professor_id: null,
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    },
                    {
                        id: 'd-4',
                        codigo: 'BD-004',
                        nome: 'Banco de Dados Relacionais',
                        creditos: 4,
                        valor_semestral: 510.0,
                        curso_id: 'c-1',
                        professor_id: null,
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    },
                    {
                        id: 'd-5',
                        codigo: 'IA-005',
                        nome: 'Inteligência Artificial Aplicada',
                        creditos: 2,
                        valor_semestral: 340.0,
                        curso_id: 'c-1',
                        professor_id: 'prof-001',
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    },
                    {
                        id: 'd-6',
                        codigo: 'UX-006',
                        nome: 'Design de Experiência do Usuário',
                        creditos: 2,
                        valor_semestral: 310.0,
                        curso_id: 'c-1',
                        professor_id: null,
                        semestre: '2026/2',
                        min_alunos: 3,
                        max_alunos: 60,
                        status: 'AGUARDANDO_QUORUM'
                    }
                ],
                matriculas: [
                    // 2 alunos já inscritos em DIW-001 para demonstrar o quórum mínimo de 3 alunos!
                    {
                        id: 'm-1',
                        aluno_id: 'alu-002',
                        disciplina_id: 'd-1',
                        semestre: '2026/2',
                        tipo_opcao: 'OBRIGATORIA',
                        status: 'MATRICULADO',
                        data_matricula: new Date().toISOString()
                    },
                    {
                        id: 'm-2',
                        aluno_id: 'alu-003',
                        disciplina_id: 'd-1',
                        semestre: '2026/2',
                        tipo_opcao: 'OBRIGATORIA',
                        status: 'MATRICULADO',
                        data_matricula: new Date().toISOString()
                    }
                ],
                cobrancas: []
            };
            localStorage.setItem('puc_matricula_db', JSON.stringify(initialData));
        }
    }

    _getLocalDB() {
        return JSON.parse(localStorage.getItem('puc_matricula_db'));
    }

    _saveLocalDB(db) {
        localStorage.setItem('puc_matricula_db', JSON.stringify(db));
    }

    getModoConexao() {
        return this.useCloud ? 'SUPABASE_CLOUD' : 'DEMO_LOCAL';
    }

    // =========================================================================
    // AUTENTICAÇÃO (Supabase Auth + Perfis)
    // =========================================================================
    async cadastrarUsuario({ nome, email, senha, tipoUsuario, matriculaRegistro }) {
        if (this.useCloud) {
            const { data: authData, error: authError } = await this.client.auth.signUp({
                email,
                password: senha
            });
            if (authError) throw new Error(authError.message);

            const userId = authData.user?.id;
            if (!userId) throw new Error('Falha ao obter ID do usuário no Supabase Auth.');

            const { error: profileError } = await this.client.from('perfis').insert([
                {
                    id: userId,
                    nome,
                    email,
                    tipo_usuario: tipoUsuario,
                    matricula_registro: matriculaRegistro
                }
            ]);
            if (profileError) throw new Error(profileError.message);

            return { id: userId, nome, email, tipo_usuario: tipoUsuario, matricula_registro: matriculaRegistro };
        } else {
            const db = this._getLocalDB();
            if (db.users.some(u => u.email === email)) {
                throw new Error('E-mail já cadastrado no sistema.');
            }
            const novo = {
                id: 'usr-' + Date.now(),
                nome,
                email,
                senha,
                tipo_usuario: tipoUsuario,
                matricula_registro: matriculaRegistro
            };
            db.users.push(novo);
            this._saveLocalDB(db);
            return novo;
        }
    }

    async login(email, senha) {
        if (this.useCloud) {
            const { data: authData, error: authError } = await this.client.auth.signInWithPassword({
                email,
                password: senha
            });
            if (authError) throw new Error('Credenciais inválidas: ' + authError.message);

            const { data: perfil, error: perfilError } = await this.client
                .from('perfis')
                .select('*')
                .eq('id', authData.user.id)
                .single();

            if (perfilError) throw new Error('Perfil de usuário não encontrado.');
            sessionStorage.setItem('puc_user_session', JSON.stringify(perfil));
            return perfil;
        } else {
            const db = this._getLocalDB();
            const user = db.users.find(u => u.email === email && u.senha === senha);
            if (!user) throw new Error('E-mail ou senha incorretos.');
            const { senha: _, ...perfilSeguro } = user;
            sessionStorage.setItem('puc_user_session', JSON.stringify(perfilSeguro));
            return perfilSeguro;
        }
    }

    async logout() {
        if (this.useCloud) {
            await this.client.auth.signOut();
        }
        sessionStorage.removeItem('puc_user_session');
    }

    getUsuarioLogado() {
        const raw = sessionStorage.getItem('puc_user_session');
        return raw ? JSON.parse(raw) : null;
    }

    // =========================================================================
    // PERÍODO DE MATRÍCULAS
    // =========================================================================
    async getPeriodoAtual() {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('periodos_matricula')
                .select('*')
                .order('criado_em', { ascending: false })
                .limit(1)
                .single();
            if (error) return { semestre: '2026/2', aberto: true };
            return data;
        } else {
            const db = this._getLocalDB();
            return db.periodos[0];
        }
    }

    async alternarPeriodoMatricula(aberto) {
        if (this.useCloud) {
            const periodo = await this.getPeriodoAtual();
            const { error } = await this.client
                .from('periodos_matricula')
                .update({ aberto })
                .eq('id', periodo.id);
            if (error) throw new Error(error.message);

            // Se encerrou o período, disciplinas com < 3 alunos são canceladas
            if (!aberto) {
                await this.processarEncerramentoPeriodo(periodo.semestre);
            }
        } else {
            const db = this._getLocalDB();
            db.periodos[0].aberto = aberto;
            if (!aberto) {
                db.disciplinas.forEach(d => {
                    const inscritos = db.matriculas.filter(
                        m => m.disciplina_id === d.id && m.status === 'MATRICULADO'
                    ).length;
                    if (inscritos < d.min_alunos) {
                        d.status = 'CANCELADA';
                    } else if (inscritos >= d.max_alunos) {
                        d.status = 'ENCERRADA';
                    } else {
                        d.status = 'ATIVA';
                    }
                });
            } else {
                db.disciplinas.forEach(d => {
                    const inscritos = db.matriculas.filter(
                        m => m.disciplina_id === d.id && m.status === 'MATRICULADO'
                    ).length;
                    d.status = inscritos >= d.max_alunos ? 'ENCERRADA' : inscritos >= d.min_alunos ? 'ATIVA' : 'AGUARDANDO_QUORUM';
                });
            }
            this._saveLocalDB(db);
        }
    }

    async processarEncerramentoPeriodo(semestre) {
        const disciplinas = await this.listarDisciplinas();
        for (const d of disciplinas) {
            const novoStatus = d.alunosInscritos < d.min_alunos
                ? 'CANCELADA'
                : d.alunosInscritos >= d.max_alunos
                ? 'ENCERRADA'
                : 'ATIVA';
            await this.client.from('disciplinas').update({ status: novoStatus }).eq('id', d.id);
        }
    }

    // =========================================================================
    // CURSOS, USUÁRIOS E DISCIPLINAS (SECRETARIA)
    // =========================================================================
    async listarCursos() {
        if (this.useCloud) {
            const { data, error } = await this.client.from('cursos').select('*').order('nome');
            if (error) throw new Error(error.message);
            return data;
        } else {
            return this._getLocalDB().cursos;
        }
    }

    async criarCurso({ codigo, nome, totalCreditos }) {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('cursos')
                .insert([{ codigo, nome, total_creditos: Number(totalCreditos) }])
                .select()
                .single();
            if (error) throw new Error(error.message);
            return data;
        } else {
            const db = this._getLocalDB();
            const novo = {
                id: 'c-' + Date.now(),
                codigo,
                nome,
                total_creditos: Number(totalCreditos)
            };
            db.cursos.push(novo);
            this._saveLocalDB(db);
            return novo;
        }
    }

    async listarProfessores() {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('perfis')
                .select('*')
                .eq('tipo_usuario', 'PROFESSOR')
                .order('nome');
            if (error) throw new Error(error.message);
            return data;
        } else {
            return this._getLocalDB().users.filter(u => u.tipo_usuario === 'PROFESSOR');
        }
    }

    async listarTodosUsuarios() {
        if (this.useCloud) {
            const { data, error } = await this.client.from('perfis').select('*').order('nome');
            if (error) throw new Error(error.message);
            return data;
        } else {
            return this._getLocalDB().users.map(({ senha, ...u }) => u);
        }
    }

    async listarDisciplinas() {
        const periodo = await this.getPeriodoAtual();
        if (this.useCloud) {
            const { data: disciplinas, error } = await this.client
                .from('disciplinas')
                .select(`
                    *,
                    cursos ( nome ),
                    perfis:professor_id ( nome )
                `)
                .order('codigo');
            if (error) throw new Error(error.message);

            const { data: matriculas } = await this.client
                .from('matriculas')
                .select('disciplina_id')
                .eq('status', 'MATRICULADO');

            const contagem = {};
            (matriculas || []).forEach(m => {
                contagem[m.disciplina_id] = (contagem[m.disciplina_id] || 0) + 1;
            });

            return disciplinas.map(d => ({
                ...d,
                cursoNome: d.cursos?.nome || 'Curso Geral',
                professorNome: d.perfis?.nome || 'A definir',
                alunosInscritos: contagem[d.id] || 0
            }));
        } else {
            const db = this._getLocalDB();
            return db.disciplinas.map(d => {
                const curso = db.cursos.find(c => c.id === d.curso_id);
                const prof = db.users.find(u => u.id === d.professor_id);
                const inscritos = db.matriculas.filter(
                    m => m.disciplina_id === d.id && m.status === 'MATRICULADO'
                ).length;

                let status = d.status;
                if (inscritos >= d.max_alunos) status = 'ENCERRADA';
                else if (!periodo.aberto && inscritos < d.min_alunos) status = 'CANCELADA';
                else if (inscritos >= d.min_alunos) status = 'ATIVA';
                else status = 'AGUARDANDO_QUORUM';

                return {
                    ...d,
                    status,
                    cursoNome: curso ? curso.nome : 'Curso Geral',
                    professorNome: prof ? prof.nome : 'A definir',
                    alunosInscritos: inscritos
                };
            });
        }
    }

    async criarDisciplina({ codigo, nome, creditos, valorSemestral, cursoId, professorId, semestre }) {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('disciplinas')
                .insert([
                    {
                        codigo,
                        nome,
                        creditos: Number(creditos),
                        valor_semestral: Number(valorSemestral),
                        curso_id: cursoId,
                        professor_id: professorId || null,
                        semestre: semestre || '2026/2'
                    }
                ])
                .select()
                .single();
            if (error) throw new Error(error.message);
            return data;
        } else {
            const db = this._getLocalDB();
            const nova = {
                id: 'd-' + Date.now(),
                codigo,
                nome,
                creditos: Number(creditos),
                valor_semestral: Number(valorSemestral),
                curso_id: cursoId,
                professor_id: professorId || null,
                semestre: semestre || '2026/2',
                min_alunos: 3,
                max_alunos: 60,
                status: 'AGUARDANDO_QUORUM'
            };
            db.disciplinas.push(nova);
            this._saveLocalDB(db);
            return nova;
        }
    }

    // =========================================================================
    // MATRÍCULAS E COBRANÇAS (ALUNO)
    // =========================================================================
    async listarMatriculasAluno(alunoId) {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('matriculas')
                .select(`
                    *,
                    disciplinas ( * )
                `)
                .eq('aluno_id', alunoId)
                .eq('status', 'MATRICULADO');
            if (error) throw new Error(error.message);
            return data;
        } else {
            const db = this._getLocalDB();
            return db.matriculas
                .filter(m => m.aluno_id === alunoId && m.status === 'MATRICULADO')
                .map(m => ({
                    ...m,
                    disciplinas: db.disciplinas.find(d => d.id === m.disciplina_id)
                }));
        }
    }

    async matricularAluno({ aluno, disciplinaId, tipoOpcao }) {
        const periodo = await this.getPeriodoAtual();
        if (!periodo.aberto) {
            throw new Error('O período de matrículas está encerrado no momento.');
        }

        const disciplinas = await this.listarDisciplinas();
        const disciplina = disciplinas.find(d => d.id === disciplinaId);
        if (!disciplina) throw new Error('Disciplina não encontrada.');

        if (disciplina.alunosInscritos >= disciplina.max_alunos || disciplina.status === 'ENCERRADA') {
            throw new Error(`Inscrições encerradas! A disciplina ${disciplina.nome} atingiu o limite máximo de 60 alunos.`);
        }

        const matriculasAtivas = await this.listarMatriculasAluno(aluno.id);
        if (matriculasAtivas.some(m => m.disciplina_id === disciplinaId)) {
            throw new Error('Você já está matriculado nesta disciplina.');
        }

        const qtdObrig = matriculasAtivas.filter(m => m.tipo_opcao === 'OBRIGATORIA').length;
        const qtdOpt = matriculasAtivas.filter(m => m.tipo_opcao === 'OPTATIVA').length;

        if (tipoOpcao === 'OBRIGATORIA' && qtdObrig >= 4) {
            throw new Error('Limite atingido: você já selecionou o máximo de 4 disciplinas como 1ª opção (Obrigatórias).');
        }
        if (tipoOpcao === 'OPTATIVA' && qtdOpt >= 2) {
            throw new Error('Limite atingido: você já selecionou o máximo de 2 disciplinas alternativas (Optativas).');
        }

        if (this.useCloud) {
            const { error } = await this.client.from('matriculas').upsert(
                [
                    {
                        aluno_id: aluno.id,
                        disciplina_id: disciplinaId,
                        semestre: periodo.semestre,
                        tipo_opcao: tipoOpcao,
                        status: 'MATRICULADO'
                    }
                ],
                { onConflict: 'aluno_id,disciplina_id,semestre' }
            );
            if (error) throw new Error(error.message);
        } else {
            const db = this._getLocalDB();
            const existente = db.matriculas.find(
                m => m.aluno_id === aluno.id && m.disciplina_id === disciplinaId
            );
            if (existente) {
                existente.status = 'MATRICULADO';
                existente.tipo_opcao = tipoOpcao;
                existente.data_matricula = new Date().toISOString();
            } else {
                db.matriculas.push({
                    id: 'm-' + Date.now(),
                    aluno_id: aluno.id,
                    disciplina_id: disciplinaId,
                    semestre: periodo.semestre,
                    tipo_opcao: tipoOpcao,
                    status: 'MATRICULADO',
                    data_matricula: new Date().toISOString()
                });
            }
            this._saveLocalDB(db);
        }

        // Notificar sistema de cobranças automaticamente após inscrição
        return await this.notificarSistemaCobranca(aluno, periodo.semestre);
    }

    async cancelarMatricula(aluno, matriculaId) {
        const periodo = await this.getPeriodoAtual();
        if (!periodo.aberto) {
            throw new Error('Não é possível cancelar matrículas fora do período oficial.');
        }

        if (this.useCloud) {
            const { error } = await this.client
                .from('matriculas')
                .update({ status: 'CANCELADA' })
                .eq('id', matriculaId);
            if (error) throw new Error(error.message);
        } else {
            const db = this._getLocalDB();
            const mat = db.matriculas.find(m => m.id === matriculaId);
            if (mat) mat.status = 'CANCELADA';
            this._saveLocalDB(db);
        }

        return await this.notificarSistemaCobranca(aluno, periodo.semestre);
    }

    async notificarSistemaCobranca(aluno, semestre) {
        const matriculasAtivas = await this.listarMatriculasAluno(aluno.id);
        const disciplinas = matriculasAtivas.map(m => ({
            codigo: m.disciplinas.codigo,
            nome: m.disciplinas.nome,
            creditos: m.disciplinas.creditos,
            valorSemestral: m.disciplinas.valor_semestral
        }));

        const payload = SistemaCobranca.gerarNotificacaoCobranca(aluno, semestre, disciplinas);

        if (this.useCloud) {
            const { data, error } = await this.client
                .from('notificacoes_cobranca')
                .insert([payload])
                .select()
                .single();
            if (error) throw new Error(error.message);
            return data;
        } else {
            const db = this._getLocalDB();
            const registro = { id: 'cob-' + Date.now(), ...payload };
            db.cobrancas.unshift(registro);
            this._saveLocalDB(db);
            return registro;
        }
    }

    async listarCobrancasAluno(alunoId) {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('notificacoes_cobranca')
                .select('*')
                .eq('aluno_id', alunoId)
                .order('criado_em', { ascending: false });
            if (error) throw new Error(error.message);
            return data;
        } else {
            return this._getLocalDB().cobrancas.filter(c => c.aluno_id === alunoId);
        }
    }

    // =========================================================================
    // CONSULTA DE ALUNOS POR DISCIPLINA (PROFESSOR)
    // =========================================================================
    async listarAlunosPorDisciplina(disciplinaId) {
        if (this.useCloud) {
            const { data, error } = await this.client
                .from('matriculas')
                .select(`
                    id,
                    tipo_opcao,
                    data_matricula,
                    perfis:aluno_id ( id, nome, email, matricula_registro )
                `)
                .eq('disciplina_id', disciplinaId)
                .eq('status', 'MATRICULADO');
            if (error) throw new Error(error.message);
            return data.map(item => ({
                matriculaId: item.id,
                tipoOpcao: item.tipo_opcao,
                dataMatricula: item.data_matricula,
                aluno: item.perfis
            }));
        } else {
            const db = this._getLocalDB();
            return db.matriculas
                .filter(m => m.disciplina_id === disciplinaId && m.status === 'MATRICULADO')
                .map(m => ({
                    matriculaId: m.id,
                    tipoOpcao: m.tipo_opcao,
                    dataMatricula: m.data_matricula,
                    aluno: db.users.find(u => u.id === m.aluno_id)
                }));
        }
    }
}

export const dbService = new SupabaseService();
