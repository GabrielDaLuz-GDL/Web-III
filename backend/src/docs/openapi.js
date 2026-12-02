module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Web III API',
        version: '1.0.0',
        description: 'API do sistema Web III: autenticação, usuários e consulta de CNPJ. Consultas válidas são salvas na tabela de empresas.',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],
    tags: [
        { name: 'Autenticação', description: 'Login por senha ou Google' },
        { name: 'Usuários', description: 'Cadastro e gerenciamento de usuários' },
        { name: 'Empresas', description: 'Consulta cadastral de CNPJ via BrasilAPI' },
        { name: 'Sistema', description: 'Rotas gerais' },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Use o token retornado pelo login, sem escrever "Bearer ".',
            },
        },
        schemas: {
            Erro: {
                type: 'object',
                properties: {
                    err: { type: 'string', example: 'Descrição do erro' },
                    error: { type: 'string', example: 'Descrição do erro' },
                },
            },
            LoginRequest: {
                type: 'object', required: ['email', 'senha'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'aluno@exemplo.com' },
                    senha: { type: 'string', format: 'password', example: 'minha-senha' },
                },
            },
            GoogleLoginRequest: {
                type: 'object', required: ['credential'],
                properties: {
                    credential: { type: 'string', description: 'ID token retornado pelo Google Identity Services.' },
                },
            },
            LoginResponse: {
                type: 'object',
                properties: {
                    token: { type: 'string', description: 'JWT usado nas rotas protegidas.' },
                    usuario: { $ref: '#/components/schemas/Usuario' },
                },
            },
            Usuario: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    nome: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@exemplo.com' },
                    foto: { type: 'string', nullable: true },
                },
            },
            UsuarioCadastro: {
                type: 'object', required: ['nome', 'email', 'senha'],
                properties: {
                    nome: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@exemplo.com' },
                    senha: { type: 'string', format: 'password', example: 'minha-senha' },
                },
            },
            UsuarioAtualizacao: {
                type: 'object', required: ['nome', 'email'],
                properties: {
                    nome: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@exemplo.com' },
                    senha: { type: 'string', format: 'password', description: 'Opcional; deixe de fora para manter a senha atual.' },
                },
            },
            EmpresaCnpj: {
                type: 'object',
                properties: {
                    cnpj: { type: 'string', example: '19131243000197' },
                    razaoSocial: { type: 'string', example: 'OPEN KNOWLEDGE BRASIL' },
                    nomeFantasia: { type: 'string', nullable: true },
                    situacaoCadastral: { type: 'string', nullable: true, example: 'ATIVA' },
                    logradouro: { type: 'string', nullable: true },
                    numero: { type: 'string', nullable: true },
                    complemento: { type: 'string', nullable: true },
                    bairro: { type: 'string', nullable: true },
                    municipio: { type: 'string', nullable: true },
                    uf: { type: 'string', nullable: true },
                    cep: { type: 'string', nullable: true },
                },
            },
        },
    },
    paths: {
        '/login': {
            post: {
                tags: ['Autenticação'], summary: 'Entrar com e-mail e senha',
                requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
                responses: {
                    200: { description: 'Login realizado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } },
                    400: { description: 'E-mail ou senha ausentes.' }, 401: { description: 'Credenciais inválidas.' }, 500: { description: 'Erro interno.' },
                },
            },
        },
        '/login/google': {
            post: {
                tags: ['Autenticação'], summary: 'Entrar com Google',
                requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/GoogleLoginRequest' } } } },
                responses: {
                    200: { description: 'Login realizado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } },
                    401: { description: 'Credencial Google inválida.' }, 409: { description: 'E-mail associado a outra conta.' }, 503: { description: 'Login Google não configurado.' },
                },
            },
        },
        '/usuarios': {
            get: {
                tags: ['Usuários'], summary: 'Listar usuários',
                responses: { 200: { description: 'Lista de usuários.', content: { 'application/json': { schema: { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } } } } } } }, 500: { description: 'Erro interno.' } },
            },
            post: {
                tags: ['Usuários'], summary: 'Cadastrar usuário',
                requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioCadastro' } } } },
                responses: { 201: { description: 'Usuário criado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } }, 400: { description: 'Dados inválidos.' }, 409: { description: 'E-mail já cadastrado.' } },
            },
        },
        '/usuarios/consultar-cnpj/{cnpj}': {
            get: {
                tags: ['Empresas'], summary: 'Consultar CNPJ na BrasilAPI',
                parameters: [{ name: 'cnpj', in: 'path', required: true, description: 'CNPJ sem pontuação.', schema: { type: 'string', pattern: '^[A-Z0-9]{12}[0-9]{2}$', example: '19131243000197' } }],
                responses: {
                    200: { description: 'Dados da empresa.', content: { 'application/json': { schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/EmpresaCnpj' } } } } } },
                    400: { description: 'CNPJ inválido.' }, 404: { description: 'CNPJ não encontrado.' }, 502: { description: 'BrasilAPI indisponível.' },
                },
            },
        },
        '/usuarios/{id}': {
            parameters: [{ name: 'id', in: 'path', required: true, description: 'Identificador numérico do usuário.', schema: { type: 'integer', example: 1 } }],
            get: {
                tags: ['Usuários'], summary: 'Buscar usuário por ID', security: [{ bearerAuth: [] }],
                responses: { 200: { description: 'Usuário encontrado.' }, 401: { description: 'Token ausente ou inválido.' }, 404: { description: 'Usuário não encontrado.' } },
            },
            put: {
                tags: ['Usuários'], summary: 'Atualizar usuário', security: [{ bearerAuth: [] }],
                requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioAtualizacao' } } } },
                responses: { 200: { description: 'Usuário atualizado.' }, 400: { description: 'Dados inválidos.' }, 401: { description: 'Token ausente ou inválido.' }, 404: { description: 'Usuário não encontrado.' } },
            },
            delete: {
                tags: ['Usuários'], summary: 'Excluir usuário', security: [{ bearerAuth: [] }],
                responses: { 200: { description: 'Usuário excluído.' }, 401: { description: 'Token ausente ou inválido.' }, 404: { description: 'Usuário não encontrado.' } },
            },
        },
        '/api/mensagem': {
            get: {
                tags: ['Sistema'], summary: 'Verificar mensagem do servidor',
                responses: { 200: { description: 'Mensagem de teste.' } },
            },
        },
    },
};
