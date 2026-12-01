import { dbService } from '../services/supabaseService.js';

document.addEventListener('DOMContentLoaded', () => {
    // Se já estiver logado, redireciona para o dashboard
    if (dbService.getUsuarioLogado()) {
        window.location.href = 'dashboard.html';
        return;
    }

    const badgeAmbiente = document.getElementById('badge-ambiente');
    const modo = dbService.getModoConexao();
    if (modo === 'SUPABASE_CLOUD') {
        badgeAmbiente.className = 'badge bg-success';
        badgeAmbiente.innerHTML = '<i class="bi bi-cloud-check me-1"></i>Conectado ao Supabase Cloud';
    } else {
        badgeAmbiente.className = 'badge bg-warning text-dark';
        badgeAmbiente.innerHTML = '<i class="bi bi-hdd-stack me-1"></i>Modo Local (Configure js/config.js para Supabase)';
    }

    const alertContainer = document.getElementById('alert-container');
    function showAlert(msg, type = 'danger') {
        alertContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show py-2 small" role="alert">
                ${msg}
                <button type="button" class="btn-close btn-sm" data-bs-dismiss="alert"></button>
            </div>
        `;
    }

    // Botões de acesso rápido para demonstração
    document.querySelectorAll('.quick-login').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('login-email').value = btn.dataset.email;
            document.getElementById('login-senha').value = '123';
            document.getElementById('login-tab').click();
        });
    });

    // Submit Login
    document.getElementById('form-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const senha = document.getElementById('login-senha').value;

        try {
            await dbService.login(email, senha);
            window.location.href = 'dashboard.html';
        } catch (err) {
            showAlert(err.message, 'danger');
        }
    });

    // Submit Cadastro
    document.getElementById('form-cadastro').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = document.getElementById('cad-nome').value.trim();
        const tipoUsuario = document.getElementById('cad-perfil').value;
        const matriculaRegistro = document.getElementById('cad-registro').value.trim();
        const email = document.getElementById('cad-email').value.trim();
        const senha = document.getElementById('cad-senha').value;

        try {
            await dbService.cadastrarUsuario({ nome, email, senha, tipoUsuario, matriculaRegistro });
            showAlert('Conta criada com sucesso! Faça login para continuar.', 'success');
            document.getElementById('form-cadastro').reset();
            document.getElementById('login-email').value = email;
            document.getElementById('login-tab').click();
        } catch (err) {
            showAlert(err.message, 'danger');
        }
    });
});
