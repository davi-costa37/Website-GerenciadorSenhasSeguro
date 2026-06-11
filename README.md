🔐 Gerenciador de Senhas com Criptografia Local (Zero-Knowledge)
Este projeto é uma aplicação web para gerenciamento seguro de credenciais. Utilizando uma arquitetura de Conhecimento Zero (Zero-Knowledge), as senhas dos sites são criptografadas diretamente no navegador do usuário antes de serem enviadas para a nuvem. Isso garante que nem mesmo os administradores do banco de dados tenham acesso às informações originais.

⚙️ Funcionalidades
Autenticação Segura: Cadastro, login e redefinição de senha por e-mail integrados nativamente com o Firebase Auth.

Criptografia AES-GCM (256-bit): Utiliza a API nativa do navegador (Web Crypto API) para derivar chaves criptográficas fortes usando o algoritmo PBKDF2 com 100.000 iterações e um salt de segurança.

Segurança Baseada em Chave Mestra: As senhas dos serviços são salvas no banco de dados em formato de matriz criptografada (contendo o Vetor de Inicialização - iv e o conteúdo cifrado). A descriptografia é feita estritamente em memória local se a chave mestra fornecida estiver correta.

Filtros e Paginação Otimizados: * Caixa de pesquisa reativa que filtra as credenciais pelo nome do site.

Sistema de paginação que limita a exibição inicial a 5 registros, reduzindo o consumo de memória no DOM.

Operações CRUD Isoladas: Consulta estruturada no Firestore parametrizada pelo ID único do usuário (uid), impedindo qualquer vazamento de dados entre contas distintas.

🛠️ Tecnologias Utilizadas
Frontend: JavaScript Avançado (ES6 Modules & Web Crypto API)

Autenticação: Firebase Authentication

Banco de Dados (BaaS): Firebase Firestore v11

📂 Formato de Armazenamento (Firestore)
Diferente de gerenciadores comuns que armazenam texto puro, cada documento na coleção senhas protege a credencial convertendo-a em um objeto binário estruturado:
senhas (coleção)
  └── [id_do_documento] (documento)
        ├── uid: "ID_DO_USUARIO_AUTENTICADO"
        ├── site: "GitHub"
        ├── usuario: "seu_usuario"
        ├── observacao: "Conta de trabalho"
        ├── criadoEm: timestamp
        └── senha (mapa/objeto criptografado)
              ├── iv: [Array de 12 bytes gerados aleatoriamente]
              └── conteudo: [Array de bytes correspondente ao texto cifrado]

📄 Licença
Este projeto está sob a licença MIT.
