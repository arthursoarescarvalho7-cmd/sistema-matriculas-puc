import { dbService } from '../services/supabaseService.js';

document.addEventListener('DOMContentLoaded', async () => {
    const usuario = dbService.getUsuarioLogado();
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Cabeçalho
    document.getElementById('nav-user-name').textContent = usuario.nome;
    document.getElementById('nav-user-role').textContent = usuario.tipo_usuario;

    document.getElementById('btn-logout').addEventListener('click', async () => {
        await dbService.logout();
        window.location.href = 'index.html';
    });

    const globalAlert = document.getElementById('global-alert');
    function showAlert(msg, type = 'success') {
        globalAlert.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${msg}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function atualizarStatusPeriodo() {
        const periodo = await dbService.getPeriodoAtual();
        document.getElementById('lbl-semestre').textContent = periodo.semestre;
        const badge = document.getElementById('badge-periodo');
        if (periodo.aberto) {
            badge.className = 'badge fs-6 px-3 py-2 bg-success';
            badge.innerHTML = '<i class="bi bi-check-circle me-1"></i>Período de Matrículas Aberto';
        } else {
            badge.className = 'badge fs-6 px-3 py-2 bg-danger';
            badge.innerHTML = '<i class="bi bi-x-circle me-1"></i>Período Encerrado';
        }
        return periodo;
    }

    await atualizarStatusPeriodo();

    // Roteamento visual por perfil
    if (usuario.tipo_usuario === 'ALUNO') {
        document.getElementById('view-aluno').classList.remove('d-none');
        await initVisaoAluno();
    } else if (usuario.tipo_usuario === 'PROFESSOR') {
        document.getElementById('view-professor').classList.remove('d-none');
        await initVisaoProfessor();
    } else if (usuario.tipo_usuario === 'SECRETARIA') {
        document.getElementById('view-secretaria').classList.remove('d-none');
        await initVisaoSecretaria();
    }

    // =========================================================================
    // LÓGICA DA VISÃO DO ALUNO
    // =========================================================================
    async function initVisaoAluno() {
        let todasDisciplinas = [];

        async function renderAluno() {
            const periodo = await atualizarStatusPeriodo();
            todasDisciplinas = await dbService.listarDisciplinas();
            const minhasMatriculas = await dbService.listarMatriculasAluno(usuario.id);
            const cobrancas = await dbService.listarCobrancasAluno(usuario.id);

            const qtdObrig = minhasMatriculas.filter(m => m.tipo_opcao === 'OBRIGATORIA').length;
            const qtdOpt = minhasMatriculas.filter(m => m.tipo_opcao === 'OPTATIVA').length;
            const valorTotal = minhasMatriculas.reduce((acc, m) => acc + Number(m.disciplinas?.valor_semestral || 0), 0);

            document.getElementById('stat-obrig').textContent = qtdObrig;
            document.getElementById('stat-opt').textContent = qtdOpt;
            document.getElementById('stat-valor').textContent = valorTotal.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            });

            renderTabelaOferta(todasDisciplinas, minhasMatriculas, periodo.aberto);
            renderMinhasMatriculas(minhasMatriculas, periodo.aberto);
            renderCobrancas(cobrancas);
        }

        function renderTabelaOferta(disciplinas, minhasMatriculas, periodoAberto) {
            const termo = document.getElementById('filtro-disciplina').value.toLowerCase();
            const filtradas = disciplinas.filter(
                d => d.nome.toLowerCase().includes(termo) || d.codigo.toLowerCase().includes(termo)
            );

            const tbody = document.getElementById('tbody-oferta-disciplinas');
            tbody.innerHTML = filtradas
                .map(d => {
                    const jaMatriculado = minhasMatriculas.some(m => m.disciplina_id === d.id);
                    const lotada = d.alunosInscritos >= d.max_alunos || d.status === 'ENCERRADA';
                    const cancelada = d.status === 'CANCELADA';
                    const desabilitar = !periodoAberto || jaMatriculado || lotada || cancelada;

                    return `
                        <tr>
                            <td>
                                <div class="fw-bold">${d.codigo} - ${d.nome}</div>
                                <small class="text-muted">${d.cursoNome} • Prof. ${d.professorNome} • ${d.creditos} créd. • R$ ${Number(d.valor_semestral).toFixed(2)}</small>
                            </td>
                            <td>
                                <span class="fw-semibold">${d.alunosInscritos}/${d.max_alunos}</span>
                                <div class="progress progress-vagas mt-1" style="width: 80px;">
                                    <div class="progress-bar ${lotada ? 'bg-danger' : 'bg-primary'}" style="width: ${(d.alunosInscritos / d.max_alunos) * 100}%"></div>
                                </div>
                            </td>
                            <td><span class="badge badge-status-${d.status}">${d.status.replace('_', ' ')}</span></td>
                            <td class="text-end">
                                ${
                                    jaMatriculado
                                        ? '<span class="badge bg-secondary">Inscrito</span>'
                                        : `
                                        <div class="btn-group btn-group-sm">
                                            <button class="btn btn-puc btn-matricular" data-id="${d.id}" data-tipo="OBRIGATORIA" ${desabilitar ? 'disabled' : ''} title="1ª Opção (Obrigatória)">
                                                1ª Opção
                                            </button>
                                            <button class="btn btn-outline-primary btn-matricular" data-id="${d.id}" data-tipo="OPTATIVA" ${desabilitar ? 'disabled' : ''} title="Alternativa (Optativa)">
                                                Optativa
                                            </button>
                                        </div>
                                        `
                                }
                            </td>
                        </tr>
                    `;
                })
                .join('');

            document.querySelectorAll('.btn-matricular').forEach(btn => {
                btn.addEventListener('click', async () => {
                    try {
                        const cobranca = await dbService.matricularAluno({
                            aluno: usuario,
                            disciplinaId: btn.dataset.id,
                            tipoOpcao: btn.dataset.tipo
                        });
                        showAlert(
                            `Matrícula confirmada! O Sistema de Cobranças foi notificado (Total atualizado: R$ ${Number(cobranca.valor_total).toFixed(2)}).`,
                            'success'
                        );
                        await renderAluno();
                    } catch (err) {
                        showAlert(err.message, 'danger');
                    }
                });
            });
        }

        function renderMinhasMatriculas(matriculas, periodoAberto) {
            const container = document.getElementById('lista-minhas-matriculas');
            if (!matriculas.length) {
                container.innerHTML = '<p class="text-muted small mb-0">Você ainda não possui matrículas ativas neste semestre.</p>';
                return;
            }

            container.innerHTML = matriculas
                .map(m => `
                    <div class="border rounded p-2 mb-2 d-flex justify-content-between align-items-center">
                        <div>
                            <span class="badge ${m.tipo_opcao === 'OBRIGATORIA' ? 'bg-primary' : 'bg-info text-dark'} mb-1">
                                ${m.tipo_opcao === 'OBRIGATORIA' ? '1ª Opção (Obrigatória)' : 'Alternativa (Optativa)'}
                            </span>
                            <div class="fw-semibold small">${m.disciplinas.codigo} - ${m.disciplinas.nome}</div>
                            <small class="text-muted">R$ ${Number(m.disciplinas.valor_semestral).toFixed(2)}</small>
                        </div>
                        <button class="btn btn-outline-danger btn-sm btn-cancelar-mat" data-id="${m.id}" ${!periodoAberto ? 'disabled' : ''}>
                            <i class="bi bi-trash"></i> Cancelar
                        </button>
                    </div>
                `)
                .join('');

            document.querySelectorAll('.btn-cancelar-mat').forEach(btn => {
                btn.addEventListener('click', async () => {
                    try {
                        await dbService.cancelarMatricula(usuario, btn.dataset.id);
                        showAlert('Matrícula cancelada e Sistema de Cobranças atualizado.', 'warning');
                        await renderAluno();
                    } catch (err) {
                        showAlert(err.message, 'danger');
                    }
                });
            });
        }

        function renderCobrancas(cobrancas) {
            const container = document.getElementById('lista-notificacoes-cobranca');
            if (!cobrancas.length) {
                container.innerHTML = '<p class="text-muted small mb-0">Nenhuma notificação enviada ao sistema financeiro.</p>';
                return;
            }

            container.innerHTML = cobrancas
                .slice(0, 4)
                .map(c => `
                    <div class="border-start border-3 border-success ps-2 mb-2 small">
                        <div class="d-flex justify-content-between">
                            <strong>Semestre ${c.semestre}</strong>
                            <span class="text-success fw-bold">R$ ${Number(c.valor_total).toFixed(2)}</span>
                        </div>
                        <div class="text-muted">
                            ${c.disciplinas_resumo.length} disciplina(s) • Status: <span class="badge bg-light text-dark border">${c.status_envio}</span>
                        </div>
                    </div>
                `)
                .join('');
        }

        document.getElementById('filtro-disciplina').addEventListener('input', () => renderAluno());
        await renderAluno();
    }

    // =========================================================================
    // LÓGICA DA VISÃO DO PROFESSOR
    // =========================================================================
    async function initVisaoProfessor() {
        const disciplinas = await dbService.listarDisciplinas();
        const lista = document.getElementById('lista-disciplinas-professor');

        lista.innerHTML = disciplinas
            .map(d => `
                <button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center btn-ver-turma" data-id="${d.id}" data-nome="${d.codigo} - ${d.nome}">
                    <div>
                        <div class="fw-semibold">${d.codigo} - ${d.nome}</div>
                        <small class="text-muted">Prof: ${d.professorNome} • Status: ${d.status}</small>
                    </div>
                    <span class="badge bg-primary rounded-pill">${d.alunosInscritos}</span>
                </button>
            `)
            .join('');

        document.querySelectorAll('.btn-ver-turma').forEach(btn => {
            btn.addEventListener('click', async () => {
                document.querySelectorAll('.btn-ver-turma').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const alunos = await dbService.listarAlunosPorDisciplina(btn.dataset.id);
                document.getElementById('titulo-alunos-disciplina').innerHTML =
                    `<i class="bi bi-people-fill me-2 text-primary"></i>${btn.dataset.nome}`;
                document.getElementById('badge-qtd-alunos-prof').textContent = `${alunos.length} aluno(s)`;

                const tbody = document.getElementById('tbody-alunos-professor');
                if (!alunos.length) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="4" class="text-center text-muted py-4">Nenhum aluno matriculado nesta disciplina até o momento.</td>
                        </tr>
                    `;
                    return;
                }

                tbody.innerHTML = alunos
                    .map(item => `
                        <tr>
                            <td><code>${item.aluno?.matricula_registro || '-'}</code></td>
                            <td class="fw-semibold">${item.aluno?.nome || 'Aluno'}</td>
                            <td>${item.aluno?.email || '-'}</td>
                            <td>
                                <span class="badge ${item.tipoOpcao === 'OBRIGATORIA' ? 'bg-primary' : 'bg-info text-dark'}">
                                    ${item.tipoOpcao}
                                </span>
                            </td>
                        </tr>
                    `)
                    .join('');
            });
        });
    }

    // =========================================================================
    // LÓGICA DA VISÃO DA SECRETARIA
    // =========================================================================
    async function initVisaoSecretaria() {
        async function renderSecretaria() {
            await atualizarStatusPeriodo();
            const cursos = await dbService.listarCursos();
            const professores = await dbService.listarProfessores();
            const disciplinas = await dbService.listarDisciplinas();
            const usuarios = await dbService.listarTodosUsuarios();

            // Popular selects
            document.getElementById('disc-curso').innerHTML = cursos
                .map(c => `<option value="${c.id}">${c.codigo} - ${c.nome} (${c.total_creditos} créd.)</option>`)
                .join('');

            document.getElementById('disc-professor').innerHTML =
                '<option value="">-- A definir --</option>' +
                professores.map(p => `<option value="${p.id}">${p.nome}</option>`).join('');

            // Tabela de disciplinas
            document.getElementById('tbody-secretaria-disciplinas').innerHTML = disciplinas
                .map(d => `
                    <tr>
                        <td><code>${d.codigo}</code></td>
                        <td class="fw-semibold">${d.nome}</td>
                        <td>${d.cursoNome}</td>
                        <td>${d.professorNome}</td>
                        <td><strong>${d.alunosInscritos}</strong> / ${d.max_alunos}</td>
                        <td><span class="badge badge-status-${d.status}">${d.status.replace('_', ' ')}</span></td>
                    </tr>
                `)
                .join('');

            // Tabela de usuários
            document.getElementById('tbody-secretaria-usuarios').innerHTML = usuarios
                .map(u => `
                    <tr>
                        <td><code>${u.matricula_registro}</code></td>
                        <td>${u.nome}</td>
                        <td>${u.email}</td>
                        <td><span class="badge bg-secondary">${u.tipo_usuario}</span></td>
                    </tr>
                `)
                .join('');
        }

        document.getElementById('btn-abrir-periodo').addEventListener('click', async () => {
            await dbService.alternarPeriodoMatricula(true);
            showAlert('Período de matrículas ABERTO com sucesso.', 'success');
            await renderSecretaria();
        });

        document.getElementById('btn-fechar-periodo').addEventListener('click', async () => {
            await dbService.alternarPeriodoMatricula(false);
            showAlert('Período ENCERRADO! Disciplinas com menos de 3 alunos foram canceladas automaticamente.', 'warning');
            await renderSecretaria();
        });

        document.getElementById('form-novo-curso').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await dbService.criarCurso({
                    codigo: document.getElementById('curso-codigo').value.trim(),
                    nome: document.getElementById('curso-nome').value.trim(),
                    totalCreditos: document.getElementById('curso-creditos').value
                });
                e.target.reset();
                showAlert('Curso cadastrado com sucesso!', 'success');
                await renderSecretaria();
            } catch (err) {
                showAlert(err.message, 'danger');
            }
        });

        document.getElementById('form-nova-disciplina').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await dbService.criarDisciplina({
                    codigo: document.getElementById('disc-codigo').value.trim(),
                    nome: document.getElementById('disc-nome').value.trim(),
                    cursoId: document.getElementById('disc-curso').value,
                    professorId: document.getElementById('disc-professor').value,
                    creditos: document.getElementById('disc-creditos').value,
                    valorSemestral: document.getElementById('disc-valor').value
                });
                e.target.reset();
                showAlert('Disciplina adicionada ao currículo do semestre!', 'success');
                await renderSecretaria();
            } catch (err) {
                showAlert(err.message, 'danger');
            }
        });

        await renderSecretaria();
    }
});
