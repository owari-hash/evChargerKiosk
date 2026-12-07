export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface ParamDef {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example?: string;
}

export interface FieldDef {
  name: string;
  type: string;
  description: string;
}

export interface CodeSnippets {
  curl: string;
  nodejs: string;
  python: string;
}

export interface ResponseSample {
  status: number;
  title: string;
  description: string;
  body: any;
}

export interface DocItem {
  id: string;
  type: 'guide' | 'endpoint';
  category: string;
  categoryLabel: string;
  title: string;
  summary: string;
  badge?: string;
  method?: HttpMethod;
  path?: string;
  scope?: string;
  authRequired?: boolean;
  description: string;
  paragraphs?: string[];
  keyPoints?: string[];
  table?: {
    head: string[];
    rows: string[][];
  };
  pathParams?: ParamDef[];
  queryParams?: ParamDef[];
  bodyParams?: ParamDef[];
  responseFields?: FieldDef[];
  codeSnippets?: CodeSnippets;
  responses?: ResponseSample[];
}

export const BASE_URL = 'https://eplug.mn/api/partner';

export const DOC_ITEMS: DocItem[] = [
  // ---------------------------------------------------------------------------
  // 1. GUIDES & OVERVIEW
  // ---------------------------------------------------------------------------
  {
    id: 'overview',
    type: 'guide',
    category: 'getting-started',
    categoryLabel: 'Ерөнхий ойлголт',
    title: 'Ерөнхий танилцуулга',
    summary: 'Eplug Partner API нь түнш байгууллага, паркийн систем, аппликейшнуудад зориулсан RESTful интерфэйс юм.',
    description:
      'Eplug Partner API-г ашиглан байгууллагууд өөрсдийн системээс цэнэглэх станцуудын бодит цагийн төлөвийг авах, бууны бэлэн байдлыг шалгах, алсаас цэнэглэлт эхлүүлэх болон зогсоох, зарцуулсан кВтц болон төлбөрийн мэдээллийг синхрончлох боломжтой.',
    paragraphs: [
      'Систем нь орчин үеийн REST архитектуртай бөгөөд JSON өгөгдлийн формат, OAuth2 Bearer token баталгаажуулалт, Refresh token rotation зарчмыг ашигладаг.',
      'Мерчант бүрт Eplug админаас эрх, IP whitelist болон зөвшөөрөгдсөн станцын хамрах хүрээг нарийвчлан тохируулж өгдөг.',
    ],
    table: {
      head: ['Үзүүлэлт', 'Утга', 'Тайлбар'],
      rows: [
        ['Үндсэн URL', 'https://eplug.mn/api/partner', 'Production орчны үндсэн хаяг'],
        ['Хөгжүүлэлтийн URL', 'http://localhost:3000/api/partner', 'Локал тест хийх хаяг'],
        ['Өгөгдлийн формат', 'JSON (application/json)', 'UTF-8 тэмдэгтийн кодчилол'],
        ['Нэвтрэлтийн төрөл', 'Bearer Token', 'Authorization: Bearer <accessToken>'],
        ['Access Token хугацаа', '2 цаг (7,200 сек)', 'Хугацаа дуусахад автоматаар шинэчилнэ'],
        ['Refresh Token хугацаа', '30 хоног', 'Rotation горимоор солигдоно'],
      ],
    },
    codeSnippets: {
      curl: `# Серверийн эрүүл мэндийн шалгалт эсвэл OpenAPI татах
curl -X GET "https://eplug.mn/api/partner/docs/openapi.json" \\
  -H "Accept: application/json"`,
      nodejs: `// OpenAPI схемийг татаж авах жишээ
const res = await fetch('https://eplug.mn/api/partner/docs/openapi.json');
const openapiSpec = await res.json();
console.log('API Version:', openapiSpec.info.version);`,
      python: `import requests

res = requests.get('https://eplug.mn/api/partner/docs/openapi.json')
spec = res.json()
print("API Title:", spec["info"]["title"])`,
    },
    responses: [
      {
        status: 200,
        title: 'OpenAPI Schema Available',
        description: 'OpenAPI 3.0.3 баримтжуулалтын JSON бүтэц амжилттай буцаана.',
        body: {
          openapi: '3.0.3',
          info: {
            title: 'Eplug Partner API',
            version: '1.0.0',
            description: 'Eplug EV Charging Station Partner & Merchant API',
          },
          paths: {
            '/auth/login': {},
            '/stations': {},
            '/sessions/start': {},
          },
        },
      },
    ],
  },
  {
    id: 'authentication',
    type: 'guide',
    category: 'getting-started',
    categoryLabel: 'Ерөнхий ойлголт',
    title: 'Нэвтрэлт & Токен авах',
    summary: 'Мерчант нь нэвтрэх нэр, нууц үгээр Access Token болон Refresh Token авч хүсэлт илгээнэ.',
    description:
      'Аюулгүй байдлыг хангах үүднээс Eplug Partner API нь богино хугацаат Access Token (2 цаг) болон урт хугацаат Refresh Token (30 хоног) ашигладаг. Refresh хийх бүрт хуучин токен хүчингүй болж, шинэ токен олгогдох (Token Rotation) зарчмаар ажилладаг.',
    paragraphs: [
      '1. Анх `/auth/login` endpoint руу мерчантын username, password-оор нэвтэрч `accessToken`, `refreshToken` авна.',
      '2. Цаашид бүх хамгаалагдсан хүсэлтийн HTTP Header-т `Authorization: Bearer <accessToken>` хэлбэрээр илгээнэ.',
      '3. Хэрэв хүсэлт `401 Unauthorized` буцаавал `/auth/refresh` дуудаж шинэ `accessToken` болон шинэ `refreshToken` авна.',
      '4. Хэрэв токен алдагдсан эсвэл гарахаар бол `/auth/revoke` дуудаж хүчингүй болгоно.',
    ],
    codeSnippets: {
      curl: `# Нэвтэрч токен авах жишээ
curl -X POST "https://eplug.mn/api/partner/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "username": "partner_fleet",
    "password": "SecurePassword123!"
  }'`,
      nodejs: `// Node.js: Токен авах ба сэргээх
const loginRes = await fetch('https://eplug.mn/api/partner/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'partner_fleet',
    password: 'SecurePassword123!'
  })
});
const { accessToken, refreshToken } = await loginRes.json();
console.log('Access Token:', accessToken);`,
      python: `import requests

res = requests.post(
    "https://eplug.mn/api/partner/auth/login",
    json={"username": "partner_fleet", "password": "SecurePassword123!"}
)
data = res.json()
access_token = data["accessToken"]
refresh_token = data["refreshToken"]`,
    },
    responses: [
      {
        status: 200,
        title: 'Амжилттай нэвтэрсэн',
        description: 'Access Token болон Refresh Token үүсгэгдэн буцна.',
        body: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: '8f92a10c-39b1-4f12-881b-872f2e719324',
          tokenType: 'Bearer',
          expiresIn: 7200,
          merchant: {
            id: '6736342898fbb934821a',
            name: 'Монгол Флит ХХК',
            code: 'mongol-fleet',
            username: 'partner_fleet',
            allowedStations: ['CP001', 'CP002'],
            allowedScopes: ['stations:read', 'sessions:read', 'sessions:write'],
          },
        },
      },
    ],
  },
  {
    id: 'security',
    type: 'guide',
    category: 'getting-started',
    categoryLabel: 'Ерөнхий ойлголт',
    title: 'Аюулгүй байдал & Хяналт',
    summary: 'IP Whitelisting, Scopes болон станцын хандалтын хязгаарлалт.',
    description:
      'Мерчант бүрийн хувьд админ самбараас аюулгүй байдлын 3 давхар хамгаалалт тохируулах боломжтой.',
    paragraphs: [
      '• IP Whitelist: Хэрэв мерчант дээр IP хаягууд бүртгэгдсэн бол зөвхөн тухайн IP-аас ирсэн хүсэлтийг зөвшөөрнө. Зөвшөөрөгдөөгүй IP-аас хандвал 403 Forbidden алдаа буцаана.',
      '• Нарийвчилсан эрх (Scopes): stations:read, tariffs:read, sessions:read, sessions:control зэрэг scope-уудаар үйлдлийг хязгаарлана.',
      '• Станцын хамрах хүрээ: Мерчант зөвхөн гэрээ хийсэн станцууддаа (allowedStations) хандах эрхтэй бөгөөд бусад станцын өгөгдөл нууцлагдана.',
      '• Автомат Лог ба Хяналт: Бүх хүсэлтийн IP, URL, хугацаа, параметр, үр дүнг систем автоматаар бүртгэж, Eplug админд харуулна.',
    ],
    table: {
      head: ['Scope нэр', 'Тайлбар', 'Шаардагдах endpoint'],
      rows: [
        ['stations:read', 'Станц болон зогсоолын жагсаалт, төлөв харах', 'GET /stations, GET /stations/:cpId, GET /parks, GET /parks/:id'],
        ['tariffs:read', 'Тариф болон үнийн урьдчилсан тооцоо авах', 'POST /price'],
        ['sessions:read', 'Идэвхтэй болон дууссан цэнэглэлт харах', 'GET /sessions/active, GET /sessions/:id'],
        ['sessions:control', 'Алсаас цэнэглэлт эхлүүлэх, зогсоох', 'POST /sessions/start, POST /sessions/stop'],
      ],
    },
  },
  {
    id: 'errors',
    type: 'guide',
    category: 'getting-started',
    categoryLabel: 'Ерөнхий ойлголт',
    title: 'Алдааны кодууд',
    summary: 'API хүсэлтийн алдааны бүтэц болон HTTP status кодуудын жагсаалт.',
    description:
      'Алдаа гарсан тохиолдолд API нь стандарт HTTP status code болон JSON форматаар алдааны тайлбарыг буцаана.',
    table: {
      head: ['Status', 'Нэр', 'Тайлбар'],
      rows: [
        ['200 OK', 'Success', 'Хүсэлт амжилттай биелсэн.'],
        ['400 Bad Request', 'Invalid Payload', 'Шаардлагатай параметр дутуу эсвэл буруу утгатай.'],
        ['401 Unauthorized', 'Auth Failed', 'Токен байхгүй, хүчингүй болсон эсвэл хугацаа дууссан.'],
        ['403 Forbidden', 'Access Denied', 'Мерчант идэвхгүй, IP зөвшөөрөгдөөгүй эсвэл scope хүрэлцэхгүй.'],
        ['404 Not Found', 'Not Found', 'Хүссэн станц эсвэл сесс олдсонгүй.'],
        ['429 Too Many Requests', 'Rate Limit', 'Нэг минутад зөвшөөрөгдсөн хүсэлтийн тоо хэтэрсэн.'],
        ['500 Internal Error', 'Server Error', 'Серверийн дотоод алдаа.'],
      ],
    },
    codeSnippets: {
      curl: `# Алдааны хариу жишээ:
{
  "error": "Энэ станц дээр үйлдэл хийх эрхгүй байна",
  "code": "FORBIDDEN_STATION"
}`,
      nodejs: `if (!res.ok) {
  const err = await res.json();
  console.error(\`HTTP \${res.status}: \${err.error}\`);
}`,
      python: `if not res.ok:
    err = res.json()
    print(f"Error {res.status_code}: {err.get('error')}")`,
    },
    responses: [
      {
        status: 400,
        title: '400 Bad Request',
        description: 'Параметр дутуу эсвэл буруу төрөлтэй үед буцна.',
        body: {
          error: 'cpId болон connectorId заавал шаардлагатай',
        },
      },
      {
        status: 401,
        title: '401 Unauthorized',
        description: 'Токен хүчингүй болсон үед буцна.',
        body: {
          error: 'Токен хүчингүй байна. Дахин нэвтэрнэ үү',
        },
      },
      {
        status: 403,
        title: '403 Forbidden',
        description: 'IP зөвшөөрөгдөөгүй эсвэл станцын эрх хүрэлцэхгүй үед буцна.',
        body: {
          error: 'Зөвшөөрөгдөөгүй IP хаяг (203.0.113.195)',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATION ENDPOINTS
  // ---------------------------------------------------------------------------
  {
    id: 'post-auth-login',
    type: 'endpoint',
    category: 'auth',
    categoryLabel: 'Нэвтрэлт ба токен',
    title: 'Нэвтэрч токен авах',
    summary: 'Мерчантын нэвтрэх нэр болон нууц үгээр 2 цагийн хугацаатай access token авна.',
    method: 'POST',
    path: '/api/partner/auth/login',
    authRequired: false,
    description:
      'Eplug админаас олгосон мерчантын нэвтрэх нэр (username) болон нууц үг (password)-ийг илгээн нэвтэрнэ. Амжилттай болбол 2 цагийн хугацаатай JWT accessToken болон 30 хоногийн хугацаатай refreshToken олгогдоно.',
    bodyParams: [
      {
        name: 'username',
        type: 'string',
        required: true,
        description: 'Мерчантын нэвтрэх нэр (жишээ: partner_fleet)',
        example: 'partner_fleet',
      },
      {
        name: 'password',
        type: 'string',
        required: true,
        description: 'Мерчантын нууц үг',
        example: 'SecurePartnerPass2026!',
      },
    ],
    responseFields: [
      { name: 'accessToken', type: 'string', description: 'Хамгаалагдсан API дуудахад ашиглах JWT токен (2 цаг)' },
      { name: 'refreshToken', type: 'string', description: 'Токен шинэчлэхэд ашиглах UUID токен (30 хоног)' },
      { name: 'tokenType', type: 'string', description: 'Токены төрөл: "Bearer"' },
      { name: 'expiresIn', type: 'number', description: 'Токены хүчинтэй секунд: 7200' },
      { name: 'merchant', type: 'object', description: 'Мерчантын дэлгэрэнгүй мэдээлэл болон эрхүүд' },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "username": "partner_fleet",
    "password": "SecurePartnerPass2026!"
  }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'partner_fleet',
    password: 'SecurePartnerPass2026!'
  })
});
const data = await res.json();
console.log('Access Token:', data.accessToken);`,
      python: `import requests

res = requests.post(
    "https://eplug.mn/api/partner/auth/login",
    json={
        "username": "partner_fleet",
        "password": "SecurePartnerPass2026!"
    }
)
data = res.json()
print("Token:", data["accessToken"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Амжилттай',
        description: 'Нэвтрэлт амжилттай болж токенууд үүсгэгдлээ.',
        body: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          refreshToken: '8f92a10c-39b1-4f12-881b-872f2e719324',
          tokenType: 'Bearer',
          expiresIn: 7200,
          merchant: {
            id: '6736342898fbb934821a',
            name: 'Таван Богд Флит ХХК',
            code: 'tavan-bogd-fleet',
            username: 'partner_fleet',
            allowedStations: ['CP001', 'CP002'],
            allowedScopes: ['stations:read', 'sessions:read', 'sessions:write'],
          },
        },
      },
      {
        status: 401,
        title: '401 Unauthorized',
        description: 'Хэрэглэгчийн нэр эсвэл нууц үг буруу үед.',
        body: {
          error: 'Хэрэглэгчийн нэр эсвэл нууц үг буруу байна',
        },
      },
    ],
  },
  {
    id: 'post-auth-refresh',
    type: 'endpoint',
    category: 'auth',
    categoryLabel: 'Нэвтрэлт ба токен',
    title: 'Токен шинэчлэх (Refresh)',
    summary: 'Хугацаа дууссан access token-ийг refresh token ашиглан автоматаар сунгана.',
    method: 'POST',
    path: '/api/partner/auth/refresh',
    authRequired: false,
    description:
      'Access token-ийн хугацаа (2 цаг) дууссан үед энэхүү endpoint-ийг дуудаж шинэ access token болон шинэ refresh token авна. Хуучин refresh token нь автоматаар хүчингүй болж солигддог (Token Rotation).',
    bodyParams: [
      {
        name: 'refreshToken',
        type: 'string',
        required: true,
        description: 'Анх нэвтрэхэд олгогдсон эсвэл өмнөх refresh-ээр авсан refresh token',
        example: '8f92a10c-39b1-4f12-881b-872f2e719324',
      },
    ],
    responseFields: [
      { name: 'accessToken', type: 'string', description: 'Шинэ 2 цагийн хугацаатай JWT токен' },
      { name: 'refreshToken', type: 'string', description: 'Шинээр үүссэн 30 хоногийн refresh token' },
      { name: 'tokenType', type: 'string', description: 'Токены төрөл: "Bearer"' },
      { name: 'expiresIn', type: 'number', description: '7200 секунд' },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/auth/refresh" \\
  -H "Content-Type: application/json" \\
  -d '{
    "refreshToken": "8f92a10c-39b1-4f12-881b-872f2e719324"
  }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/auth/refresh', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    refreshToken: currentRefreshToken
  })
});
const data = await res.json();
currentAccessToken = data.accessToken;
currentRefreshToken = data.refreshToken;`,
      python: `import requests

res = requests.post(
    "https://eplug.mn/api/partner/auth/refresh",
    json={"refreshToken": current_refresh_token}
)
data = res.json()
new_access_token = data["accessToken"]
new_refresh_token = data["refreshToken"]`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Шинэчлэгдсэн',
        description: 'Токен амжилттай шинэчлэгдлээ.',
        body: {
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new...',
          refreshToken: '9a83b21d-40c2-4e23-992c-983f3f820435',
          tokenType: 'Bearer',
          expiresIn: 7200,
        },
      },
      {
        status: 401,
        title: '401 Unauthorized',
        description: 'Refresh token хүчингүй болсон эсвэл цуцлагдсан үед.',
        body: {
          error: 'Refresh token хүчингүй болсон байна. Дахин нэвтэрнэ үү',
        },
      },
    ],
  },
  {
    id: 'post-auth-revoke',
    type: 'endpoint',
    category: 'auth',
    categoryLabel: 'Нэвтрэлт ба токен',
    title: 'Токен хүчингүй болгох (Revoke)',
    summary: 'Мерчантын одоогийн refresh token эсвэл бүх идэвхтэй токенуудыг цуцална.',
    method: 'POST',
    path: '/api/partner/auth/revoke',
    authRequired: false,
    description:
      'Системээс гарах эсвэл токен алдагдсан байж болзошгүй үед тодорхой refresh token-ийг буцааж цуцална. Хэрэв Authorization толгойтой дуудвал тухайн мерчантын бүх идэвхтэй токен цуцлагдана.',
    bodyParams: [
      {
        name: 'refreshToken',
        type: 'string',
        required: false,
        description: 'Хүчингүй болгох refresh token',
        example: '8f92a10c-39b1-4f12-881b-872f2e719324',
      },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/auth/revoke" \\
  -H "Content-Type: application/json" \\
  -d '{
    "refreshToken": "8f92a10c-39b1-4f12-881b-872f2e719324"
  }'`,
      nodejs: `await fetch('https://eplug.mn/api/partner/auth/revoke', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ refreshToken: currentRefreshToken })
});`,
      python: `import requests

requests.post(
    "https://eplug.mn/api/partner/auth/revoke",
    json={"refreshToken": current_refresh_token}
)`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Цуцлагдсан',
        description: 'Токен амжилттай хүчингүй боллоо.',
        body: {
          message: 'Токен амжилттай хүчингүй боллоо',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. MERCHANT PROFILE
  // ---------------------------------------------------------------------------
  {
    id: 'get-me',
    type: 'endpoint',
    category: 'merchant',
    categoryLabel: 'Мерчантын мэдээлэл',
    title: 'Миний профайл & эрх шалгах',
    summary: 'Хүсэлт илгээж буй мерчантын мэдээлэл, зөвшөөрөгдсөн станц болон scope эрхийг харах.',
    method: 'GET',
    path: '/api/partner/me',
    authRequired: true,
    description:
      'Одоогийн accessToken-ээр мерчантын нэр, код, зөвшөөрөгдсөн станцын кодууд (allowedStations), зөвшөөрөгдсөн үйлдлийн эрхүүд (allowedScopes), болон нийт дуудсан хүсэлтийн статистикийг буцаана.',
    responseFields: [
      { name: 'id', type: 'string', description: 'Мерчантын ID' },
      { name: 'name', type: 'string', description: 'Байгууллагын нэр' },
      { name: 'code', type: 'string', description: 'Мерчантын slug код' },
      { name: 'username', type: 'string', description: 'Нэвтрэх хэрэглэгчийн нэр' },
      { name: 'allowedStations', type: 'string[]', description: 'Хамаарах станцуудын cpId жагсаалт (хоосон бол бүх станц)' },
      { name: 'allowedScopes', type: 'string[]', description: 'Олгогдсон эрхүүд' },
      { name: 'isActive', type: 'boolean', description: 'Мерчант идэвхтэй эсэх' },
      { name: 'ipWhitelist', type: 'string[]', description: 'Зөвшөөрөгдсөн IP хаягууд' },
      { name: 'telemetry', type: 'object', description: 'Нийт хийсэн API дуудлага, сүүлд хандсан огноо' },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/me" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/me', {
  headers: {
    'Authorization': \`Bearer \${accessToken}\`
  }
});
const me = await res.json();
console.log('Merchant:', me.name, 'Allowed Stations:', me.allowedStations);`,
      python: `import requests

res = requests.get(
    "https://eplug.mn/api/partner/me",
    headers={"Authorization": f"Bearer {access_token}"}
)
me = res.json()
print("Allowed Scopes:", me["allowedScopes"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Мерчант мэдээлэл',
        description: 'Мерчантын бүх эрх болон телеметр буцаана.',
        body: {
          id: '6736342898fbb934821a',
          name: 'Таван Богд Флит ХХК',
          code: 'tavan-bogd-fleet',
          username: 'partner_fleet',
          clientId: 'TB-FLEET-CLIENT',
          allowedStations: ['CP001', 'CP002'],
          allowedScopes: ['stations:read', 'sessions:read', 'sessions:write'],
          isActive: true,
          ipWhitelist: ['203.0.113.10'],
          telemetry: {
            totalRequests: 1420,
            lastActiveAt: '2026-11-14T11:20:00.000Z',
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. STATIONS ENDPOINTS
  // ---------------------------------------------------------------------------
  {
    id: 'get-stations',
    type: 'endpoint',
    category: 'stations',
    categoryLabel: 'Станц ба холбогч',
    title: 'Станцуудын жагсаалт авах',
    summary: 'Мерчантад зөвшөөрөгдсөн цэнэглэх станцуудын байршил, онлайн төлөв, буунуудын мэдээлэл.',
    method: 'GET',
    path: '/api/partner/stations',
    scope: 'stations:read',
    authRequired: true,
    description:
      'Мерчантад оноосон (allowedStations) бүх цэнэглэх станцуудыг буцаана. Станц бүрийн OCPP холболт идэвхтэй байгаа эсэх (isOnline), холбогч буу тус бүрийн бэлэн байдал (Available, Charging, Faulted гэх мэт) болон хүчин чадлыг (кВт) шууд харах боломжтой.',
    queryParams: [
      {
        name: 'status',
        type: 'string',
        required: false,
        description: 'Төлөвөөр шүүх: "online" эсвэл "offline"',
        example: 'online',
      },
    ],
    responseFields: [
      { name: 'cpId', type: 'string', description: 'Станцын дугаар (жишээ: CP001)' },
      { name: 'name', type: 'string', description: 'Станцын нэр' },
      { name: 'location', type: 'string', description: 'Байршил, дүүрэг' },
      { name: 'address', type: 'string', description: 'Дэлгэрэнгүй хаяг' },
      { name: 'isOnline', type: 'boolean', description: 'OCPP холболт бодит цагт холбоотой эсэх' },
      { name: 'vendor', type: 'string', description: 'Үйлдвэрлэгч' },
      { name: 'model', type: 'string', description: 'Загвар' },
      { name: 'connectors', type: 'array', description: 'Холбогч буунуудын жагсаалт (төрөл, статус, чадал)' },
      {
        name: 'connectors[].code',
        type: 'string | null',
        description: 'Тухайн хошууны QR наалтын код (https://eplug.mn/c/<code>). Кодыг өөрийн талд шууд тааруулахад ашиглана.',
      },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/stations?status=online" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/stations', {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const stations = await res.json();
console.log(\`Нийт \${stations.length} станц байна.\`);`,
      python: `import requests

res = requests.get(
    "https://eplug.mn/api/partner/stations",
    headers={"Authorization": f"Bearer {access_token}"}
)
stations = res.json()
for st in stations:
    print(f"Station: {st['name']} ({st['cpId']}) - Online: {st['isOnline']}")`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Станцын жагсаалт',
        description: 'Станцуудын жагсаалт буцаана.',
        body: {
          stations: [
            {
              id: '6736342898fbb934821a',
              cpId: 'CP001',
              name: 'МЕТА ЦЕНТР - Барилгын материалын худалдааны төв',
              address: 'WV6C+98V Bayangol, Нарны зам -16/5',
              latitude: 47.9102,
              longitude: 106.8854,
              vendor: 'StarCharge',
              model: 'Titan 120kW',
              parkId: 'PRK-0012',
              parkName: 'МЕТА ЦЕНТР',
              tariffPerKwh: 1000,
              tariff: {
                id: 'TRF-CP001',
                name: 'Цагийн тариф',
                currency: 'MNT',
                periods: [
                  { start: '06:00', end: '17:00', kw_price: 900 },
                  { start: '17:00', end: '22:00', kw_price: 1000 },
                  { start: '22:00', end: '06:00', kw_price: 700 },
                ],
                price_now: 1000,
                price_min: 700,
                price_max: 1000,
              },
              isOnline: true,
              connectors: [
                {
                  connectorId: 1,
                  code: 'CXQ57S',
                  type: 'GBT_DC',
                  currentType: 'DC',
                  powerKw: 120,
                  status: 'Available',
                  errorCode: 'NoError',
                  tariff_id: 'TRF-CP001',
                  price_now: 1000,
                },
                {
                  connectorId: 2,
                  code: 'SARC8X',
                  type: 'GBT_DC',
                  currentType: 'DC',
                  powerKw: 120,
                  status: 'Charging',
                  errorCode: 'NoError',
                  tariff_id: 'TRF-CP001',
                  price_now: 1000,
                },
              ],
            },
          ],
          total: 1,
        },
      },
    ],
  },
  {
    id: 'get-station-by-id',
    type: 'endpoint',
    category: 'stations',
    categoryLabel: 'Станц ба холбогч',
    title: 'Нэг станцын дэлгэрэнгүй',
    summary: 'Тодорхой нэг станцын бодит цагийн дэлгэрэнгүй мэдээлэл.',
    method: 'GET',
    path: '/api/partner/stations/:cpId',
    scope: 'stations:read',
    authRequired: true,
    description:
      'Станцын дугаар (cpId)-аар шүүж тухайн станцын холболтын төлөв, буунууд, байршлын координат болон сүүлд холбогдсон огноог авна.',
    pathParams: [
      {
        name: 'cpId',
        type: 'string',
        required: true,
        description: 'Станцын код (жишээ: CP001)',
        example: 'CP001',
      },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/stations/CP001" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/stations/CP001', {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const station = await res.json();
console.log(station.name, station.isOnline);`,
      python: `import requests

res = requests.get(
    "https://eplug.mn/api/partner/stations/CP001",
    headers={"Authorization": f"Bearer {access_token}"}
)
station = res.json()
print("Station status:", station["isOnline"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Станцын мэдээлэл',
        description: 'Станцын дэлгэрэнгүй буцаана.',
        body: {
          id: '6736342898fbb934821a',
          cpId: 'CP001',
          name: 'МЕТА ЦЕНТР - Барилгын материалын худалдааны төв',
          address: 'WV6C+98V Bayangol, Нарны зам -16/5',
          latitude: 47.9102,
          longitude: 106.8854,
          vendor: 'StarCharge',
          model: 'Titan 120kW',
          parkId: 'PRK-0012',
          parkName: 'МЕТА ЦЕНТР',
          tariffPerKwh: 1000,
          tariff: {
            id: 'TRF-CP001',
            name: 'Цагийн тариф',
            currency: 'MNT',
            periods: [
              { start: '06:00', end: '17:00', kw_price: 900 },
              { start: '17:00', end: '22:00', kw_price: 1000 },
              { start: '22:00', end: '06:00', kw_price: 700 },
            ],
            price_now: 1000,
            price_min: 700,
            price_max: 1000,
          },
          isOnline: true,
          connectors: [
            {
              connectorId: 1,
              code: 'CXQ57S',
              type: 'GBT_DC',
              currentType: 'DC',
              powerKw: 120,
              status: 'Available',
              errorCode: 'NoError',
              tariff_id: 'TRF-CP001',
              price_now: 1000,
            },
          ],
        },
      },
      {
        status: 404,
        title: '404 Not Found',
        description: 'Станц олдсонгүй эсвэл хандах эрхгүй үед.',
        body: {
          error: 'Станц олдсонгүй',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4b. QR STICKERS — scan an Eplug sticker inside a partner app
  // ---------------------------------------------------------------------------
  {
    id: 'qr-sticker-flow',
    type: 'guide',
    category: 'qr',
    categoryLabel: 'QR наалт уншуулах',
    title: 'Eplug QR наалтаар цэнэглэлт эхлүүлэх',
    badge: 'Шинэ',
    summary:
      'Танай апп Eplug-ийн QR наалтыг өөрийн скан хийгчээр уншиж, төлбөрөө өөрийн платформ дээр аваад цэнэглэлт эхлүүлэх урсгал.',
    description:
      'Eplug-ийн цэнэглэгч бүрийн хошуун (буу) дээр https://eplug.mn/c/<код> хаягтай QR наалт байдаг. Код нь 6 тэмдэгттэй, тухайн хошуунд байнга оноогдсон бөгөөд станцын нэр өөрчлөгдсөн ч солигдохгүй. Танай хэрэглэгч станц дээр очоод танай апп-аар энэ QR-г уншуулахад доорх 4 алхмаар цэнэглэлт эхэлнэ.',
    paragraphs: [
      '1. Скан: QR-аас https://eplug.mn/c/ гэж эхэлсэн хаяг уншигдвал сүүлийн 6 тэмдэгтийг (жишээ: CXQ57S) код болгон авна. Өөр хаяг бол Eplug-ийн наалт биш.',
      '2. Код тайлах: GET /api/partner/connectors/{code} дуудаж станц, хошуу (cpId, connectorId), хошууны төлөв, одоогийн үнийг авна. Хэрэглэгчдээ станцын нэр, "Хошуу A/B", үнийг харуулна.',
      '3. Төлбөр: Хошуу Available эсвэл Preparing төлөвтэй бол хэрэглэгчээс төлбөр, урьдчилгаа эсвэл баталгаажуулалтыг танай платформ дээр авна.',
      '4. Эхлүүлэх: POST /api/partner/sessions/start-д 2-р алхмаас авсан cpId, connectorId-г яг тэр чигээр нь, давхардалгүй client_ref-тэй илгээнэ. Үргэлжлэл, эцсийн дүнг webhook эсвэл GET /api/partner/sessions/{id}-аар авна.',
      'Хошуу A нь connectorId 1, хошуу B нь connectorId 2-той тэнцүү. Гэхдээ үүнийг өөрөө тааж бүү тооцоол — үргэлж кодоор тайлж авсан connectorId-г ашиглана.',
      'Код тайлахад stations:read, цэнэглэлт эхлүүлэхэд sessions:control эрх хэрэгтэй. Танай мерчантад зөвшөөрөгдөөгүй станцын код 404 буцаана.',
      'Сүлжээний саатлыг багасгах бол GET /api/partner/stations-ийн хариуны connectors[].code талбараар кодыг урьдчилан хадгалж болно. Гэхдээ эхлүүлэхийн өмнө төлөвийг заавал шинэчилнэ.',
    ],
    table: {
      head: ['QR-аас уншигдсан утга', 'Код', 'Үр дүн'],
      rows: [
        ['https://eplug.mn/c/CXQ57S', 'CXQ57S', 'Тайлна → cpId, connectorId'],
        ['https://eplug.mn/c/sarc8x', 'SARC8X', 'Жижиг үсэг зөвшөөрнө'],
        ['https://example.com/abc', '—', 'Eplug-ийн наалт биш, дуудахгүй'],
      ],
    },
    codeSnippets: {
      curl: `# 1. QR-аас код салгах: https://eplug.mn/c/CXQ57S → CXQ57S
# 2. Код тайлах
curl -X GET "https://eplug.mn/api/partner/connectors/CXQ57S" \\
  -H "Authorization: Bearer <accessToken>"

# 3. (Танай платформ дээр төлбөр авна)

# 4. Цэнэглэлт эхлүүлэх
curl -X POST "https://eplug.mn/api/partner/sessions/start" \\
  -H "Authorization: Bearer <accessToken>" \\
  -H "Content-Type: application/json" \\
  -d '{ "cpId": "META", "connectorId": 1, "client_ref": "order-20261207-0001" }'`,
      nodejs: `const BASE = 'https://eplug.mn/api/partner';
const STICKER = /^https:\\/\\/eplug\\.mn\\/c\\/([A-Za-z0-9-]{6,8})\\/?$/;

export async function startFromQr(scanned, accessToken, chargeCustomer) {
  const m = STICKER.exec(scanned.trim());
  if (!m) throw new Error('Eplug-ийн QR наалт биш байна');
  const headers = { Authorization: \`Bearer \${accessToken}\` };

  // 2. Код тайлах
  const res = await fetch(\`\${BASE}/connectors/\${m[1]}\`, { headers });
  if (res.status === 404) throw new Error('Энэ наалт олдсонгүй эсвэл эрхгүй');
  const gun = await res.json();
  if (!['Available', 'Preparing'].includes(gun.connector.status)) {
    throw new Error('Хошуу одоогоор чөлөөгүй байна');
  }

  // 3. Танай платформ дээр төлбөр авна
  const order = await chargeCustomer({ station: gun.station.name, pricePerKwh: gun.connector.price_now });

  // 4. Цэнэглэлт эхлүүлэх
  const start = await fetch(\`\${BASE}/sessions/start\`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ cpId: gun.cpId, connectorId: gun.connectorId, client_ref: order.id }),
  });
  return start.json();
}`,
      python: `import re
import requests

BASE = "https://eplug.mn/api/partner"
STICKER = re.compile(r"^https://eplug\\.mn/c/([A-Za-z0-9-]{6,8})/?$")

def start_from_qr(scanned, access_token, charge_customer):
    m = STICKER.match(scanned.strip())
    if not m:
        raise ValueError("Eplug-ийн QR наалт биш байна")
    headers = {"Authorization": f"Bearer {access_token}"}

    # 2. Код тайлах
    res = requests.get(f"{BASE}/connectors/{m.group(1)}", headers=headers)
    if res.status_code == 404:
        raise ValueError("Энэ наалт олдсонгүй эсвэл эрхгүй")
    gun = res.json()
    if gun["connector"]["status"] not in ("Available", "Preparing"):
        raise ValueError("Хошуу одоогоор чөлөөгүй байна")

    # 3. Танай платформ дээр төлбөр авна
    order = charge_customer(station=gun["station"]["name"], price_per_kwh=gun["connector"]["price_now"])

    # 4. Цэнэглэлт эхлүүлэх
    start = requests.post(
        f"{BASE}/sessions/start",
        headers=headers,
        json={"cpId": gun["cpId"], "connectorId": gun["connectorId"], "client_ref": order["id"]},
    )
    return start.json()`,
    },
  },
  {
    id: 'get-connector-by-code',
    type: 'endpoint',
    category: 'qr',
    categoryLabel: 'QR наалт уншуулах',
    title: 'QR наалтын кодоор хошуу олох',
    badge: 'Шинэ',
    summary: 'Наалтын 6 тэмдэгттэй кодыг станц, хошуу (cpId, connectorId), төлөв, үнэ болгон тайлна.',
    method: 'GET',
    path: '/api/partner/connectors/:code',
    scope: 'stations:read',
    authRequired: true,
    description:
      'https://eplug.mn/c/<code> хаягийн сүүлийн хэсэг болох кодыг дамжуулна. Хариуны cpId, connectorId-г POST /api/partner/sessions/start-д шууд ашиглана. charger.mn-ээр дамжиж ажилладаг станцад ч мөн Eplug-ийн cpId-г буцаана — эхлүүлэх үед шилжүүлгийг Eplug өөрөө хийнэ.',
    pathParams: [
      {
        name: 'code',
        type: 'string',
        required: true,
        description: 'QR наалтын 6 тэмдэгттэй код. Жижиг үсэг, зай, зураасыг тооцохгүй.',
        example: 'CXQ57S',
      },
    ],
    responseFields: [
      { name: 'code', type: 'string', description: 'Цэвэрлэсэн код (том үсгээр)' },
      { name: 'cpId', type: 'string', description: 'sessions/start-д илгээх станцын дугаар' },
      { name: 'connectorId', type: 'integer', description: 'sessions/start-д илгээх хошууны дугаар (A = 1, B = 2)' },
      { name: 'station', type: 'object', description: 'Станцын нэр, хаяг, координат, онлайн эсэх' },
      { name: 'connector', type: 'object', description: 'Хошууны төрөл, чадал, төлөв (status), одоогийн үнэ (price_now)' },
      { name: 'tariffPerKwh', type: 'number', description: 'Одоогийн 1 кВтц-ийн үнэ (НӨАТ-тэй, ₮)' },
      { name: 'tariff', type: 'object', description: 'Цагийн бүсчилсэн тарифын дэлгэрэнгүй' },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/connectors/CXQ57S" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const code = 'https://eplug.mn/c/CXQ57S'.split('/c/')[1];
const res = await fetch(\`https://eplug.mn/api/partner/connectors/\${code}\`, {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const gun = await res.json();
console.log(gun.station.name, gun.cpId, gun.connectorId, gun.connector.status);`,
      python: `import requests

code = "https://eplug.mn/c/CXQ57S".split("/c/")[1]
res = requests.get(
    f"https://eplug.mn/api/partner/connectors/{code}",
    headers={"Authorization": f"Bearer {access_token}"}
)
gun = res.json()
print(gun["station"]["name"], gun["cpId"], gun["connectorId"], gun["connector"]["status"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Хошуу олдлоо',
        description: 'Наалтын код хаана байгааг буцаана.',
        body: {
          code: 'CXQ57S',
          cpId: 'META',
          connectorId: 1,
          station: {
            id: '6736342898fbb934821a',
            cpId: 'META',
            name: 'МЕТА ЦЕНТР - Барилгын материалын худалдааны төв',
            address: 'WV6C+98V Bayangol, Нарны зам -16/5',
            latitude: 47.9102,
            longitude: 106.8854,
            parkId: 'PRK-0012',
            parkName: 'МЕТА ЦЕНТР',
            isOnline: true,
          },
          connector: {
            connectorId: 1,
            code: 'CXQ57S',
            type: 'GBT_DC',
            currentType: 'DC',
            powerKw: 120,
            status: 'Available',
            errorCode: 'NoError',
            tariff_id: 'TRF-META',
            price_now: 1000,
          },
          tariffPerKwh: 1000,
          tariff: {
            id: 'TRF-META',
            name: 'Цагийн тариф',
            currency: 'MNT',
            price_now: 1000,
          },
        },
      },
      {
        status: 404,
        title: '404 Not Found',
        description: 'Код олдоогүй, эсвэл тухайн станц танай мерчантад зөвшөөрөгдөөгүй (аль аль нь ижил хариу).',
        body: {
          error: 'Энэ код олдсонгүй эсвэл хандах эрхгүй байна',
        },
      },
      {
        status: 403,
        title: '403 Forbidden',
        description: 'Токенд stations:read эрх байхгүй.',
        body: {
          error: 'Энэ үйлдлийг хийх "stations:read" эрх олгогдоогүй байна',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. CHARGING SESSIONS ENDPOINTS
  // ---------------------------------------------------------------------------
  {
    id: 'post-session-start',
    type: 'endpoint',
    category: 'sessions',
    categoryLabel: 'Цэнэглэлт удирдах',
    title: 'Алсаас цэнэглэлт эхлүүлэх',
    badge: 'Шинэ',
    summary: 'OCPP RemoteStartTransaction командаар станцын сонгосон буун дээр цэнэглэлт эхлүүлнэ.',
    method: 'POST',
    path: '/api/partner/sessions/start',
    scope: 'sessions:control',
    authRequired: true,
    description:
      'Станц руу машин залгагдсан байх үед уг endpoint-ийг дуудаж цэнэглэлтийг алсаас эхлүүлнэ. Станцын дугаар (cpId), холбогч бууны дугаар (connectorId)-ийг илгээнэ. Станц амжилттай хариу өгвөл transactionId үүснэ.',
    bodyParams: [
      {
        name: 'cpId',
        type: 'string',
        required: true,
        description: 'Цэнэглэх станцын код',
        example: 'CP001',
      },
      {
        name: 'connectorId',
        type: 'number',
        required: true,
        description: 'Холбогч бууны дугаар (1 эсвэл 2)',
        example: '1',
      },
      {
        name: 'idTag',
        type: 'string',
        required: false,
        description: 'Цэнэглэлтэд ашиглах RFID / виртуал таг (хоосон бол мерчантын виртуал таг автоматаар ашиглагдана)',
        example: 'PARTNER-RFID-01',
      },
      {
        name: 'stop_price',
        type: 'number | null',
        required: false,
        description: 'Хэрэглэгчийн урьдчилж төлсөн дүн (₮). Тарифаар тооцсон дүн үүнд хүрмэгц CSMS өөрөө зогсооно (stopReason: LimitReached)',
        example: '31000',
      },
      {
        name: 'stop_kw',
        type: 'number | null',
        required: false,
        description: 'Цэнэглэх кВт·ц (kWh) дээд хязгаар. Хүрмэгц CSMS өөрөө зогсооно',
        example: '25',
      },
      {
        name: 'client_ref',
        type: 'string',
        required: false,
        description: 'Мерчантын нэхэмжлэлийн дугаар (Idempotency). Ижил утга давхар ирвэл шинэ сесс үүсгэхгүй, анхны хариуг буцаана',
        example: 'INV-20261201-0042',
      },
    ],
    responseFields: [
      { name: 'status', type: 'string', description: 'OCPP командыг хүлээн авсан эсэх ("Accepted")' },
      { name: 'transactionId', type: 'number', description: 'Үүссэн цэнэглэлтийн сессийн дугаар' },
      { name: 'cpId', type: 'string', description: 'Станцын дугаар' },
      { name: 'connectorId', type: 'number', description: 'Холбогч буу' },
      { name: 'idTag', type: 'string', description: 'Ашигласан таг' },
      { name: 'stop_price', type: 'number | null', description: 'Тохируулсан мөнгөн дүнгийн хязгаар' },
      { name: 'stop_kw', type: 'number | null', description: 'Тохируулсан кВт·ц хязгаар' },
      { name: 'tariff_id', type: 'string', description: 'Хэрэглэгдэж буй тарифын ID' },
      { name: 'startedAt', type: 'string', description: 'Эхэлсэн огноо (ISO 8601)' },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/sessions/start" \\
  -H "Authorization: Bearer <accessToken>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "cpId": "CP001",
    "connectorId": 1
  }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/sessions/start', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${accessToken}\`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    cpId: 'CP001',
    connectorId: 1
  })
});
const result = await res.json();
console.log('Session started! Transaction ID:', result.transactionId);`,
      python: `import requests

res = requests.post(
    "https://eplug.mn/api/partner/sessions/start",
    headers={"Authorization": f"Bearer {access_token}"},
    json={"cpId": "CP001", "connectorId": 1}
)
session = res.json()
print("Transaction ID:", session["transactionId"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Эхэлсэн',
        description: 'Цэнэглэлт амжилттай эхэллээ.',
        body: {
          status: 'Accepted',
          transactionId: 10842,
          cpId: 'CP001',
          connectorId: 1,
          idTag: 'PARTNER-tavan-bogd-fleet',
          stop_price: 31000,
          stop_kw: null,
          tariff_id: 'TRF-CP001',
          startedAt: '2026-11-14T11:32:00.000Z',
        },
      },
      {
        status: 400,
        title: '400 Bad Request',
        description: 'Хязгаар буруу (INVALID_LIMIT), тарифгүй (PRICE_NOT_SET), давхар ref (DUPLICATE_REF) эсвэл станц офлайн үед.',
        body: {
          error: 'Хязгаарын утга 0-ээс их байх ёстой',
          code: 'INVALID_LIMIT',
        },
      },
    ],
  },
  {
    id: 'post-session-stop',
    type: 'endpoint',
    category: 'sessions',
    categoryLabel: 'Цэнэглэлт удирдах',
    title: 'Цэнэглэлт алсаас зогсоох',
    summary: 'OCPP RemoteStopTransaction командаар явагдаж буй цэнэглэлтийг дуусгана.',
    method: 'POST',
    path: '/api/partner/sessions/stop',
    scope: 'sessions:control',
    authRequired: true,
    description:
      'Явагдаж буй цэнэглэлтийн transactionId-ийг илгээн станцад цэнэглэлтийг зогсоох тушаал өгнө. Станц амжилттай хариулснаар гүйдэл таслагдаж, тоолуурын эцсийн заалт бүртгэгдэнэ.',
    bodyParams: [
      {
        name: 'transactionId',
        type: 'number',
        required: true,
        description: 'Зогсоох цэнэглэлтийн сессийн дугаар',
        example: '10842',
      },
    ],
    responseFields: [
      { name: 'status', type: 'string', description: 'Зогсоох тушаалын үр дүн: "Accepted"' },
      { name: 'transactionId', type: 'number', description: 'Зогсоосон сессийн дугаар' },
      { name: 'stoppedAt', type: 'string', description: 'Зогссон огноо (ISO 8601)' },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/sessions/stop" \\
  -H "Authorization: Bearer <accessToken>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "transactionId": 10842
  }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/sessions/stop', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${accessToken}\`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ transactionId: 10842 })
});
const result = await res.json();
console.log('Session stop status:', result.status);`,
      python: `import requests

res = requests.post(
    "https://eplug.mn/api/partner/sessions/stop",
    headers={"Authorization": f"Bearer {access_token}"},
    json={"transactionId": 10842}
)
print("Stop result:", res.json())`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Зогссон',
        description: 'Цэнэглэлт зогсоох тушаал амжилттай илгээгдлээ.',
        body: {
          status: 'Accepted',
          transactionId: 10842,
          stoppedAt: '2026-11-14T11:45:00.000Z',
        },
      },
    ],
  },
  {
    id: 'get-sessions-active',
    type: 'endpoint',
    category: 'sessions',
    categoryLabel: 'Цэнэглэлт удирдах',
    title: 'Идэвхтэй цэнэглэлтүүдийг харах',
    summary: 'Мерчантын станцууд дээр одоо явагдаж буй бодит цагийн цэнэглэлтийн жагсаалт.',
    method: 'GET',
    path: '/api/partner/sessions/active',
    scope: 'sessions:read',
    authRequired: true,
    description:
      'Одоо яг явагдаж буй (дуусаагүй) бүх цэнэглэлтүүдийн бодит цагийн кВтц зарцуулалт, өнгөрсөн минут болон тоолуурын сүүлийн шинэчлэгдсэн заалтыг буцаана.',
    responseFields: [
      { name: 'transactionId', type: 'number', description: 'Сессийн дугаар' },
      { name: 'cpId', type: 'string', description: 'Станцын дугаар' },
      { name: 'stationName', type: 'string', description: 'Станцын нэр' },
      { name: 'connectorId', type: 'number', description: 'Бууны дугаар' },
      { name: 'startTimestamp', type: 'string', description: 'Эхэлсэн цаг' },
      { name: 'elapsedMinutes', type: 'number', description: 'Өнгөрсөн хугацаа (минутаар)' },
      { name: 'currentKwh', type: 'number', description: 'Одоогийн цэнэглэсэн кВтц' },
      { name: 'lastMeterUpdate', type: 'string', description: 'Тоолуурын сүүлийн мэдээлэл ирсэн цаг' },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/sessions/active" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/sessions/active', {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const activeSessions = await res.json();
console.log('Active Sessions:', activeSessions);`,
      python: `import requests

res = requests.get(
    "https://eplug.mn/api/partner/sessions/active",
    headers={"Authorization": f"Bearer {access_token}"}
)
for s in res.json():
    print(f"Tx #{s['transactionId']} - {s['currentKwh']} kWh ({s['elapsedMinutes']} min)")`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Идэвхтэй сессүүд',
        description: 'Явагдаж буй цэнэглэлтүүдийн жагсаалт.',
        body: [
          {
            transactionId: 10842,
            cpId: 'CP001',
            stationName: 'МЕТА ЦЕНТР - Барилгын материалын худалдааны төв',
            connectorId: 1,
            idTag: 'PARTNER-tavan-bogd-fleet',
            startTimestamp: '2026-11-14T11:32:00.000Z',
            elapsedMinutes: 18,
            currentKwh: 24.5,
            lastMeterUpdate: '2026-11-14T11:50:00.000Z',
          },
        ],
      },
    ],
  },
  {
    id: 'get-session-by-id',
    type: 'endpoint',
    category: 'sessions',
    categoryLabel: 'Цэнэглэлт удирдах',
    title: 'Сессийн дэлгэрэнгүй & тооцоолол',
    badge: 'Шинэ',
    summary: 'Тодорхой нэг цэнэглэлтийн зарцуулсан нийт кВтц, үргэлжилсэн хугацаа, дууссан шалтгаан.',
    method: 'GET',
    path: '/api/partner/sessions/:id',
    scope: 'sessions:read',
    authRequired: true,
    description:
      'Сессийн дугаар (transactionId)-аар шүүж нийт цэнэглэсэн цахилгааны хэмжээ (energyKwh), нийт хугацаа (durationMin), эхэлсэн болон дууссан огноо, зогссон шалтгааныг (Remote, Local, EVDisconnected гэх мэт) харна.',
    pathParams: [
      {
        name: 'id',
        type: 'number',
        required: true,
        description: 'Цэнэглэлтийн сессийн дугаар (transactionId)',
        example: '10842',
      },
    ],
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/sessions/10842" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/sessions/10842', {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const session = await res.json();
console.log('Total Energy (kWh):', session.energyKwh);`,
      python: `import requests

res = requests.get(
    "https://eplug.mn/api/partner/sessions/10842",
    headers={"Authorization": f"Bearer {access_token}"}
)
session = res.json()
print("Session kWh:", session["energyKwh"], "Duration:", session["durationMin"])`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Сессийн мэдээлэл',
        description: 'Сессийн дэлгэрэнгүй тооцоолол.',
        body: {
          transactionId: 10842,
          client_ref: 'INV-20261201-0042',
          cpId: 'CP001',
          stationName: 'МЕТА ЦЕНТР - Барилгын материалын худалдааны төв',
          connectorId: 1,
          idTag: 'PARTNER-tavan-bogd-fleet',
          status: 'stopped',
          started_at: '2026-11-14T11:00:00.000Z',
          stopped_at: '2026-11-14T11:42:00.000Z',
          total_kwh: 36.8,
          total_minutes: 42,
          total_amount: 31000,
          stop_reason: 'LimitReached',
          tariff: { id: 'TRF-CP001', name: 'Цагийн тариф' },
          price_breakdown: [
            {
              from: '2026-11-14T11:00:00.000Z',
              to: '2026-11-14T11:42:00.000Z',
              period: '18:00–22:00',
              kw_price: 1000,
              kwh: 36.8,
              amount: 31000,
            },
          ],
          price_adjusted: { by: 'stop_price', real_kwh: 36.84, real_amount: 31040 },
          battery: { start: 23, now: 68 },
          energyKwh: 36.8,
          durationMin: 42,
          stopReason: 'LimitReached',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. PARKS, PRICE ESTIMATION & WEBHOOKS
  // ---------------------------------------------------------------------------
  {
    id: 'get-parks',
    type: 'endpoint',
    category: 'parks',
    categoryLabel: 'Зогсоол & Тариф',
    title: 'Зогсоолуудын жагсаалт (Parks)',
    badge: 'Шинэ',
    summary: 'Нэг байршилд байгаа станцуудыг зогсоолоор (park → station → connector) бүлэглэн авна.',
    method: 'GET',
    path: '/api/partner/parks',
    scope: 'stations:read',
    authRequired: true,
    description:
      'Газрын зураг дээр нэг зогсоолын олон цэнэглэгчийг давхардуулахгүйгээр 1 цэг болгон харуулахад зориулагдсан. Зогсоолд бүртгэгдээгүй ганцаарчилсан станцыг автоматаар 1 станцтай park болгож буцаана.',
    codeSnippets: {
      curl: `curl -X GET "https://eplug.mn/api/partner/parks" \\
  -H "Authorization: Bearer <accessToken>"`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/parks', {
  headers: { 'Authorization': \`Bearer \${accessToken}\` }
});
const { parks } = await res.json();`,
      python: `res = requests.get("https://eplug.mn/api/partner/parks", headers={"Authorization": f"Bearer {access_token}"})
parks = res.json()["parks"]`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Зогсоолууд',
        description: 'Зогсоолоор бүлэглэсэн станц, хошуу, тарифын мэдээлэл.',
        body: {
          parks: [
            {
              id: 'PRK-0012',
              name: 'МЕТА ЦЕНТР',
              address: 'Барилгын материалын худалдааны төв',
              latitude: 47.9102,
              longitude: 106.8854,
              openHours: '24/7',
              isActive: true,
              tariff: {
                id: 'TRF-CP001',
                name: 'Цагийн тариф',
                currency: 'MNT',
                periods: [
                  { start: '06:00', end: '17:00', kw_price: 900 },
                  { start: '17:00', end: '22:00', kw_price: 1000 },
                  { start: '22:00', end: '06:00', kw_price: 700 },
                ],
                price_now: 1000,
                price_min: 700,
                price_max: 1000,
              },
              stations: [
                {
                  cpId: 'CP001',
                  name: 'Зүүн талын эхний',
                  isOnline: true,
                  connectors: [
                    {
                      connectorId: 1,
                      type: 'CCS2',
                      currentType: 'DC',
                      powerKw: 60,
                      status: 'Available',
                      tariffId: 'TRF-CP001',
                      priceNow: 1000,
                    },
                  ],
                },
              ],
            },
          ],
          total: 1,
        },
      },
    ],
  },
  {
    id: 'post-price',
    type: 'endpoint',
    category: 'parks',
    categoryLabel: 'Зогсоол & Тариф',
    title: 'Үнийн урьдчилсан тооцоо',
    badge: 'Шинэ',
    summary: 'Өгсөн дүн (₮) эсвэл кВт·ц-аар цэнэглэлтийн хугацаа болон цагийн бүс бүрийн задаргааг тооцоолно.',
    method: 'POST',
    path: '/api/partner/price',
    scope: 'tariffs:read',
    authRequired: true,
    description:
      'Цэнэглэж эхлэхээс өмнө хэрэглэгчид «энэ дүнгээр хэдэн кВт·ц, хэдэн минут, аль цагийн бүсэд хэдэн ₮ болох»-ыг харуулахад ашиглана.',
    bodyParams: [
      { name: 'cpId', type: 'string', required: true, description: 'Станцын код', example: 'CP001' },
      { name: 'connectorId', type: 'number', required: false, description: 'Бууны дугаар (default: 1)', example: '1' },
      { name: 'amount', type: 'number', required: false, description: 'Төлөх дүн (₮) — kwh эсвэл amount заавал', example: '30000' },
      { name: 'kwh', type: 'number', required: false, description: 'Цэнэглэх хэмжээ (кВт·ц)', example: '30' },
      { name: 'power_kw', type: 'number', required: false, description: 'Машины/хошууны чадал (кВт)', example: '60' },
    ],
    codeSnippets: {
      curl: `curl -X POST "https://eplug.mn/api/partner/price" \\
  -H "Authorization: Bearer <accessToken>" \\
  -H "Content-Type: application/json" \\
  -d '{ "cpId": "CP001", "connectorId": 1, "amount": 50000 }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/price', {
  method: 'POST',
  headers: { 'Authorization': \`Bearer \${accessToken}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ cpId: 'CP001', connectorId: 1, amount: 50000 })
});
const estimate = await res.json();`,
      python: `res = requests.post(
    "https://eplug.mn/api/partner/price",
    headers={"Authorization": f"Bearer {access_token}"},
    json={"cpId": "CP001", "connectorId": 1, "amount": 50000}
)`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Тооцоолол',
        description: 'Цагийн бүсээр задалсан урьдчилсан тооцоолол.',
        body: {
          amount: 50000,
          kwh: 50,
          time: 50,
          currency: 'MNT',
          power_kw: 60,
          price_now: 1000,
          price_min: 700,
          price_max: 1000,
          breakdown: [
            {
              from: '2026-12-01T13:00:00.000Z',
              to: '2026-12-01T13:50:00.000Z',
              period: '17:00–22:00',
              kw_price: 1000,
              kwh: 50,
              amount: 50000,
            },
          ],
          assumed_start_price: false,
          truncated: false,
        },
      },
      {
        status: 400,
        title: '400 PRICE_NOT_SET',
        description: 'Станцад тариф тохируулаагүй үед.',
        body: { error: 'Станцад тариф тохируулаагүй байна', code: 'PRICE_NOT_SET' },
      },
    ],
  },
  {
    id: 'put-webhook',
    type: 'endpoint',
    category: 'webhooks',
    categoryLabel: 'Webhook & Бодит цаг',
    title: 'Webhook URL бүртгэх (HMAC-SHA256)',
    badge: 'Шинэ',
    summary: 'Сессийн төлөв, тоолуур болон хошууны статусыг бодит цагт хүлээн авах URL тохируулна.',
    method: 'PUT',
    path: '/api/partner/webhook',
    authRequired: true,
    description:
      'Мерчант бүр өөрийн accessToken-оор өөрийн серверийн бодит HTTPS Webhook хаягаа бүртгүүлнэ (зөвхөн танай мерчантын эхлүүлсэн сесс болон зөвшөөрөгдсөн станцын event-үүд очно). Таны сервер рүү session.started, session.updated (≥30 сек тутамд), session.stopped, session.failed, connector.status event-үүдийг POST хүсэлтээр илгээнэ. Хүсэлт бүр X-Eplug-Signature: sha256=<HMAC-SHA256(secret, raw_body)> header-тэй байна. 2xx буцаахгүй бол 1м, 5м, 30м, 2ц дарааллаар дахин оролдоно.',
    bodyParams: [
      {
        name: 'url',
        type: 'string',
        required: true,
        description: 'Танай серверийн бодит HTTPS Webhook хүлээн авах URL (жишээ хаягийг өөрийнхөөрөө солино уу)',
        example: 'https://api.partner.mn/webhooks/eplug',
      },
      {
        name: 'events',
        type: 'string[]',
        required: false,
        description: 'Хүлээн авах event жагсаалт (хоосон бол бүх 5 event идэвхжинэ)',
        example: '["session.started","session.updated","session.stopped","session.failed","connector.status"]',
      },
    ],
    codeSnippets: {
      curl: `curl -X PUT "https://eplug.mn/api/partner/webhook" \\
  -H "Authorization: Bearer <accessToken>" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://api.partner.mn/webhooks/eplug" }'`,
      nodejs: `const res = await fetch('https://eplug.mn/api/partner/webhook', {
  method: 'PUT',
  headers: { 'Authorization': \`Bearer \${accessToken}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://api.partner.mn/webhooks/eplug' })
});
const { secret } = await res.json(); // X-Eplug-Signature шалгахад хадгална`,
      python: `res = requests.put(
    "https://eplug.mn/api/partner/webhook",
    headers={"Authorization": f"Bearer {access_token}"},
    json={"url": "https://api.partner.mn/webhooks/eplug"}
)
secret = res.json()["secret"]`,
    },
    responses: [
      {
        status: 200,
        title: '200 OK — Бүртгэгдсэн',
        description: 'Webhook хаяг болон HMAC secret.',
        body: {
          ok: true,
          url: 'https://api.partner.mn/webhooks/eplug',
          events: ['session.started', 'session.updated', 'session.stopped', 'session.failed', 'connector.status'],
          secret: '9f4b2c1a...hmac_secret',
        },
      },
    ],
  },
  {
    id: 'webhook-events',
    type: 'guide',
    category: 'webhooks',
    categoryLabel: 'Webhook & Бодит цаг',
    title: 'Webhook Event Payloads & Гарын үсэг',
    badge: 'Шинэ',
    summary: 'Event бүрийн илгээх JSON бүтэц болон X-Eplug-Signature (HMAC-SHA256) шалгах жишээ.',
    description:
      'Eplug CSMS нь таны бүртгүүлсэн HTTPS хаяг руу доорх 5 төрлийн event-ийг POST хүсэлтээр илгээнэ. Хүсэлт бүр X-Eplug-Signature, X-Eplug-Event, X-Eplug-Event-Id header-тэй байна.',
    table: {
      head: ['Event', 'Хэзээ илгээх'],
      rows: [
        ['session.started', 'Станц StartTransaction хүлээн авсан үед'],
        ['session.updated', 'MeterValues ирэх бүрд (дор хаяж 30 сек тутамд)'],
        ['session.stopped', 'StopTransaction — эцсийн дүн, price_breakdown задаргаатай'],
        ['session.failed', 'Станц start-ийг татгалзсан эсвэл timeout болсон үед'],
        ['connector.status', 'StatusNotification (Available, Preparing, Charging, Faulted, Unavailable)'],
      ],
    },
    codeSnippets: {
      curl: `# Webhook Headers:
X-Eplug-Event: session.updated
X-Eplug-Event-Id: evt_7f3a1c2b9e10
X-Eplug-Signature: sha256=<HMAC-SHA256(secret, raw_body)>`,
      nodejs: `import crypto from 'node:crypto';

function verifyEplugSignature(rawBody: string, headerSig: string, secret: string): boolean {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(headerSig));
}`,
      python: `import hmac, hashlib

def verify_eplug_signature(raw_body: bytes, header_sig: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header_sig)`,
    },
    responses: [
      {
        status: 200,
        title: 'session.started',
        description: 'Цэнэглэлт эхэлсэн үед илгээх payload.',
        body: {
          event: 'session.started',
          event_id: 'evt_1a2b3c4d5e6f',
          sent_at: '2026-12-01T12:02:24.000Z',
          data: {
            transactionId: 10842,
            client_ref: 'INV-20261201-0042',
            cpId: 'CP001',
            connectorId: 1,
            status: 'running',
            started_at: '2026-12-01T12:02:23.389Z',
            stopped_at: null,
            total_kwh: 0,
            total_minutes: 0,
            total_amount: 0,
            price_now: 1500,
            stop_price: 31000,
            stop_kw: null,
            battery: { start: 23, now: 23 },
            stop_reason: null,
          },
        },
      },
      {
        status: 201,
        title: 'session.updated',
        description: 'Цэнэглэж байх үед (≥30 сек тутамд) илгээх payload.',
        body: {
          event: 'session.updated',
          event_id: 'evt_7f3a1c2b9e10',
          sent_at: '2026-12-01T12:20:00.000Z',
          data: {
            transactionId: 10842,
            client_ref: 'INV-20261201-0042',
            cpId: 'CP001',
            connectorId: 1,
            status: 'running',
            started_at: '2026-12-01T12:02:23.389Z',
            stopped_at: null,
            total_kwh: 7.42,
            total_minutes: 18,
            total_amount: 11130,
            price_now: 1500,
            stop_price: 31000,
            stop_kw: null,
            battery: { start: 23, now: 41 },
            stop_reason: null,
          },
        },
      },
      {
        status: 202,
        title: 'session.stopped',
        description: 'Цэнэглэлт дууссаны дараа эцсийн дүн болон задаргаатай илгээх payload.',
        body: {
          event: 'session.stopped',
          event_id: 'evt_9d8c7b6a5f4e',
          sent_at: '2026-12-01T13:00:06.000Z',
          data: {
            transactionId: 10842,
            client_ref: 'INV-20261201-0042',
            cpId: 'CP001',
            connectorId: 1,
            status: 'stopped',
            started_at: '2026-12-01T12:02:23.389Z',
            stopped_at: '2026-12-01T13:00:05.000Z',
            total_kwh: 20.67,
            total_minutes: 58,
            total_amount: 31000,
            stop_reason: 'LimitReached',
            tariff: { id: 'TRF-CP001', name: 'Цагийн тариф' },
            price_breakdown: [
              {
                from: '2026-12-01T12:02:23.389Z',
                to: '2026-12-01T13:00:05.000Z',
                period: '18:00–22:00',
                kw_price: 1500,
                kwh: 20.67,
                amount: 31000,
              },
            ],
            price_adjusted: { by: 'stop_price', real_kwh: 20.71, real_amount: 31060 },
            battery: { start: 23, now: 68 },
          },
        },
      },
      {
        status: 400,
        title: 'session.failed',
        description: 'Цэнэглэлт эхлүүлэх команд татгалзагдсан эсвэл timeout болсон үед.',
        body: {
          event: 'session.failed',
          event_id: 'evt_4e5f6a7b8c9d',
          sent_at: '2026-12-01T12:02:35.000Z',
          data: {
            client_ref: 'INV-20261201-0042',
            cpId: 'CP001',
            connectorId: 1,
            status: 'failed',
            reason: 'Rejected',
          },
        },
      },
      {
        status: 204,
        title: 'connector.status',
        description: 'Хошууны статус солигдох бүрд илгээх payload.',
        body: {
          event: 'connector.status',
          event_id: 'evt_2b3c4d5e6f7a',
          sent_at: '2026-12-01T12:01:10.000Z',
          data: {
            cpId: 'CP001',
            connectorId: 1,
            status: 'Preparing',
            errorCode: 'NoError',
          },
        },
      },
    ],
  },
];

