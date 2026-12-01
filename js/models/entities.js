/**
 * Camada de Modelos de Domínio (alinhada ao Diagrama de Classes UML)
 * Contém as classes, atributos e métodos de negócio do Sistema de Matrículas.
 */

export class Usuario {
    constructor({ id, nome, email, tipoUsuario, matriculaRegistro }) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.tipoUsuario = tipoUsuario; // 'ALUNO' | 'PROFESSOR' | 'SECRETARIA'
        this.matriculaRegistro = matriculaRegistro;
    }

    validarPerfil(perfilEsperado) {
        return this.tipoUsuario === perfilEsperado;
    }
}

export class Aluno extends Usuario {
    constructor(dados) {
        super({ ...dados, tipoUsuario: 'ALUNO' });
        this.limiteObrigatorias = 4;
        this.limiteOptativas = 2;
    }

    podeMatricular(matriculasAtivas, tipoOpcao) {
        const qtdObrigatorias = matriculasAtivas.filter(m => m.tipoOpcao === 'OBRIGATORIA').length;
        const qtdOptativas = matriculasAtivas.filter(m => m.tipoOpcao === 'OPTATIVA').length;

        if (tipoOpcao === 'OBRIGATORIA') {
            return qtdObrigatorias < this.limiteObrigatorias;
        }
        if (tipoOpcao === 'OPTATIVA') {
            return qtdOptativas < this.limiteOptativas;
        }
        return false;
    }
}

export class Professor extends Usuario {
    constructor(dados) {
        super({ ...dados, tipoUsuario: 'PROFESSOR' });
    }
}

export class Secretaria extends Usuario {
    constructor(dados) {
        super({ ...dados, tipoUsuario: 'SECRETARIA' });
    }
}

export class Curso {
    constructor({ id, codigo, nome, totalCreditos }) {
        this.id = id;
        this.codigo = codigo;
        this.nome = nome;
        this.totalCreditos = Number(totalCreditos);
    }
}

export class Disciplina {
    constructor({
        id,
        codigo,
        nome,
        creditos,
        valorSemestral,
        cursoId,
        cursoNome = '',
        professorId = null,
        professorNome = 'A definir',
        semestre = '2026/2',
        minAlunos = 3,
        maxAlunos = 60,
        status = 'AGUARDANDO_QUORUM',
        alunosInscritos = 0
    }) {
        this.id = id;
        this.codigo = codigo;
        this.nome = nome;
        this.creditos = Number(creditos);
        this.valorSemestral = Number(valorSemestral || 450);
        this.cursoId = cursoId;
        this.cursoNome = cursoNome;
        this.professorId = professorId;
        this.professorNome = professorNome;
        this.semestre = semestre;
        this.minAlunos = Number(minAlunos);
        this.maxAlunos = Number(maxAlunos);
        this.status = status;
        this.alunosInscritos = Number(alunosInscritos);
    }

    temVagasDisponiveis() {
        return this.alunosInscritos < this.maxAlunos && this.status !== 'CANCELADA' && this.status !== 'ENCERRADA';
    }

    atingiuQuorumMinimo() {
        return this.alunosInscritos >= this.minAlunos;
    }

    calcularStatusAtual(periodoAberto = true) {
        if (this.alunosInscritos >= this.maxAlunos) {
            return 'ENCERRADA';
        }
        if (!periodoAberto && this.alunosInscritos < this.minAlunos) {
            return 'CANCELADA';
        }
        if (this.alunosInscritos >= this.minAlunos) {
            return 'ATIVA';
        }
        return 'AGUARDANDO_QUORUM';
    }
}

export class Matricula {
    constructor({ id, alunoId, disciplinaId, semestre, tipoOpcao, status = 'MATRICULADO', dataMatricula }) {
        this.id = id;
        this.alunoId = alunoId;
        this.disciplinaId = disciplinaId;
        this.semestre = semestre;
        this.tipoOpcao = tipoOpcao; // 'OBRIGATORIA' (1ª opção) | 'OPTATIVA' (alternativa)
        this.status = status; // 'MATRICULADO' | 'CANCELADA'
        this.dataMatricula = dataMatricula || new Date().toISOString();
    }
}

export class SistemaCobranca {
    /**
     * Calcula o resumo financeiro e gera payload de notificação para o sistema de cobranças.
     */
    static gerarNotificacaoCobranca(aluno, semestre, disciplinasMatriculadas) {
        const itens = disciplinasMatriculadas.map(d => ({
            codigo: d.codigo,
            nome: d.nome,
            creditos: d.creditos,
            valor: Number(d.valorSemestral)
        }));

        const valorTotal = itens.reduce((acc, item) => acc + item.valor, 0);

        return {
            aluno_id: aluno.id,
            semestre,
            disciplinas_resumo: itens,
            valor_total: valorTotal,
            status_envio: 'NOTIFICADO_COBRANCA',
            criado_em: new Date().toISOString()
        };
    }
}
