import type { DocItem } from './docs-data';

export const OCPI_BASE_URL = 'https://eplug.mn/ocpi';

export const OCPI_DOC_ITEMS: DocItem[] = [
  {
    id: 'ocpi-intro',
    type: 'guide',
    category: 'ocpi-getting-started',
    categoryLabel: 'OCPI 2.2.1 Ерөнхий',
    title: 'OCPI 2.2.1 Танилцуулга',
    summary: 'Eplug.mn-ийн станцуудыг өөрийн апп болон платформд гаргаж, хэрэглэгчдээрээ цэнэглүүлэх OCPI 2.2.1 CPO API.',
    badge: 'OCPI 2.2.1',
    description:
      'Протокол нь OCPI 2.2.1 бөгөөд энд Eplug.mn нь CPO (Charge Point Operator), харин таны систем eMSP (e-Mobility Service Provider) үүрэгтэй ажиллана. Стандарт OCPI 2.2.1 хэрэгжүүлэлттэй систем бол шууд холбогдох боломжтой.',
    paragraphs: [
      'Нэвтрэлт нь OCPI 2.2.1 стандартын дагуу Authorization: Token <base64(token)> хэлбэртэй байна (2.1.1-ийн энгийн token-ийг мөн хүлээж авна).',
      'Бүх мөнгөн дүн MNT (₮), цагийн бүс нь Asia/Ulaanbaatar (+08:00), timestamp нь UTC Z форматтай (жишээ: 2026-12-17T08:30:00Z) байна.',
    ],
    table: {
      head: ['Үзүүлэлт', 'Утга', 'Тайлбар'],
      rows: [
        ['Үндсэн хаяг', 'https://eplug.mn/ocpi', 'Production OCPI суурь URL'],
        ['Versions URL', 'https://eplug.mn/ocpi/versions', 'Нээлтийн endpoint'],
        ['Бидний Party', 'MN / EPL', 'country_code / party_id'],
        ['Формат', 'JSON · UTF-8', 'Стандарт OCPI 2.2.1 envelope'],
        ['Нэвтрэлт', 'Token <base64(token)>', 'OCPI 2.2.1 Base64 token'],
        ['Валют', 'MNT (₮)', 'Төлбөрийн тооцооны нэгж'],
      ],
    },
  },
  {
    id: 'ocpi-onboarding',
    type: 'guide',
    category: 'ocpi-getting-started',
    categoryLabel: 'OCPI 2.2.1 Ерөнхий',
    title: 'Холболт ба Token A/B/C',
    summary: 'Credentials handshake-аар хоёр тал бие биеийнхээ API-г дуудах Token B болон Token C-г солилцоно.',
    description:
      'Eplug админаас танд нэг удаагийн Token A болон Versions URL олгоно. Та POST /ocpi/2.2.1/credentials руу өөрийн Token B, versions URL болон eMSP roles-оо илгээснээр холболт идэвхжиж Token C-г хариуд авна.',
    keyPoints: [
      'Token A: Eplug → Түнш (зөвхөн нэг удаагийн бүртгэлд, handshake амжилттай болмогц хүчингүй болно)',
      'Token B: Таны сервер рүү Eplug дуудах үед ашиглана (Locations PATCH, Sessions PUT/PATCH, CDRs POST, CommandResult POST)',
      'Token C: Та Eplug-ийн CPO endpoint-уудыг дуудахдаа Authorization: Token <base64(Token C)> хэлбэрээр ашиглана',
      'PUT /ocpi/2.2.1/credentials-аар token шинэчилж, DELETE /ocpi/2.2.1/credentials-аар холболт салгана',
    ],
    table: {
      head: ['status_code', 'HTTP', 'Утга'],
      rows: [
        ['1000', '200', 'Амжилттай'],
        ['2000', '401 · 403', 'Token буруу эсвэл өөр түншийн өгөгдөл'],
        ['2001', '400', 'Параметр дутуу буюу roles таарахгүй'],
        ['2003', '404', 'Location, EVSE эсвэл Connector олдсонгүй'],
        ['2004', '404', 'Token олдсонгүй'],
        ['3001–3003', '400', 'Handshake үед таны versions / 2.2.1 endpoint-д хүрч чадсангүй'],
      ],
    },
  },
  {
    id: 'ocpi-versions',
    type: 'endpoint',
    category: 'ocpi-auth',
    categoryLabel: 'Хувилбар & Холболт',
    title: 'Versions & Endpoints авах',
    method: 'GET',
    path: '/versions',
    summary: 'Дэмжигдсэн OCPI хувилбар болон 2.2.1 endpoint жагсаалтыг авна.',
    authRequired: true,
    description: 'Token A эсвэл Token C-ээр дуудна. Endpoint URL-уудыг хатуу бичилгүй GET /ocpi/2.2.1 хариунаас уншиж хадгална уу.',
    codeSnippets: {
      curl: `curl https://eplug.mn/ocpi/versions \\
  -H "Authorization: Token $(printf %s "$TOKEN" | base64)"`,
      nodejs: `const tokenB64 = Buffer.from(process.env.OCPI_TOKEN!).toString('base64');
const res = await fetch('https://eplug.mn/ocpi/2.2.1', {
  headers: { Authorization: \`Token \${tokenB64}\` },
});
console.log(await res.json());`,
      python: `import base64, requests
b64 = base64.b64encode(TOKEN.encode()).decode()
r = requests.get('https://eplug.mn/ocpi/2.2.1', headers={'Authorization': f'Token {b64}'})
print(r.json())`,
    },
    responses: [
      {
        status: 200,
        title: 'OCPI 2.2.1 Endpoints',
        description: 'Eplug CPO модулиудын жагсаалт',
        body: {
          data: {
            version: '2.2.1',
            endpoints: [
              { identifier: 'credentials', role: 'SENDER', url: 'https://eplug.mn/ocpi/2.2.1/credentials' },
              { identifier: 'locations', role: 'SENDER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/locations' },
              { identifier: 'tariffs', role: 'SENDER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/tariffs' },
              { identifier: 'sessions', role: 'SENDER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/sessions' },
              { identifier: 'cdrs', role: 'SENDER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/cdrs' },
              { identifier: 'tokens', role: 'RECEIVER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/tokens' },
              { identifier: 'commands', role: 'RECEIVER', url: 'https://eplug.mn/ocpi/2.2.1/cpo/commands' },
            ],
          },
          status_code: 1000,
          timestamp: '2026-12-17T08:30:00Z',
        },
      },
    ],
  },
  {
    id: 'ocpi-credentials',
    type: 'endpoint',
    category: 'ocpi-auth',
    categoryLabel: 'Хувилбар & Холболт',
    title: 'Credentials Handshake',
    method: 'POST',
    path: '/2.2.1/credentials',
    summary: 'Token A-гаар бүртгэл баталгаажуулж, Token B илгээн Token C авна.',
    authRequired: true,
    description:
      'Token A-г Authorization header-т илгээнэ. Хүсэлтэд өөрийн Token B, /versions URL болон тохиролцсон country_code / party_id бүхий EMSP role-ийг дамжуулна.',
    bodyParams: [
      { name: 'token', type: 'string', required: true, description: 'Таны Token B (Eplug таныг дуудахдаа ашиглана)' },
      { name: 'url', type: 'string', required: true, description: 'Таны OCPI /versions URL' },
      { name: 'roles', type: 'array', required: true, description: 'country_code болон party_id нь бүртгэлтэй таарах ёстой' },
    ],
    codeSnippets: {
      curl: `curl -X POST https://eplug.mn/ocpi/2.2.1/credentials \\
  -H "Authorization: Token <base64(Token A)>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "token": "your-token-b",
    "url": "https://api.partner.mn/ocpi/versions",
    "roles": [{
      "role": "EMSP",
      "country_code": "MN",
      "party_id": "CHR",
      "business_details": { "name": "Partner" }
    }]
  }'`,
      nodejs: `const res = await fetch('https://eplug.mn/ocpi/2.2.1/credentials', {
  method: 'POST',
  headers: {
    Authorization: \`Token \${Buffer.from(TOKEN_A).toString('base64')}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    token: TOKEN_B,
    url: 'https://api.partner.mn/ocpi/versions',
    roles: [{ role: 'EMSP', country_code: 'MN', party_id: 'CHR', business_details: { name: 'Partner' } }],
  }),
});`,
      python: `requests.post(
    'https://eplug.mn/ocpi/2.2.1/credentials',
    headers={'Authorization': f'Token {b64_token_a}'},
    json={
        'token': TOKEN_B,
        'url': 'https://api.partner.mn/ocpi/versions',
        'roles': [{'role': 'EMSP', 'country_code': 'MN', 'party_id': 'CHR', 'business_details': {'name': 'Partner'}}],
    },
)`,
    },
    responses: [
      {
        status: 200,
        title: 'Handshake амжилттай',
        description: 'Хариуны data.token нь таны цаашид ашиглах Token C',
        body: {
          data: {
            token: 'generated-token-c',
            url: 'https://eplug.mn/ocpi/versions',
            roles: [
              {
                role: 'CPO',
                country_code: 'MN',
                party_id: 'EPL',
                business_details: { name: 'Eplug.mn', website: 'https://www.eplug.mn' },
              },
            ],
          },
          status_code: 1000,
          timestamp: '2026-12-17T08:30:00Z',
        },
      },
    ],
  },
  {
    id: 'ocpi-locations',
    type: 'endpoint',
    category: 'ocpi-cpo',
    categoryLabel: 'Станц & Тариф',
    title: 'Locations жагсаалт',
    method: 'GET',
    path: '/2.2.1/cpo/locations',
    summary: 'Танд зөвшөөрөгдсөн Eplug станцуудыг хуудаслалттай (Link, X-Total-Count) буцаана.',
    authRequired: true,
    description:
      'Станц бүр нэг Location, хошуу бүр нэг EVSE (<cpId>-<connectorId>) болж гарна. Өдөрт 1 удаа бүтнээр татаж, амьд статусыг манай PATCH webhook-оор эсвэл GET /locations/{location_id}-аар шалгана уу.',
    queryParams: [
      { name: 'offset', type: 'number', required: false, description: 'Эхлэх индекс (0-ээс)', example: '0' },
      { name: 'limit', type: 'number', required: false, description: 'Нэг хуудасны хэмжээ (1–100)', example: '50' },
      { name: 'date_from', type: 'string', required: false, description: 'ISO 8601 UTC огнооноос хойш' },
      { name: 'date_to', type: 'string', required: false, description: 'ISO 8601 UTC огноо хүртэл' },
    ],
    codeSnippets: {
      curl: `curl "https://eplug.mn/ocpi/2.2.1/cpo/locations?limit=50&offset=0" \\
  -H "Authorization: Token <base64(Token C)>"`,
      nodejs: `const res = await fetch('https://eplug.mn/ocpi/2.2.1/cpo/locations?limit=50', {
  headers: { Authorization: \`Token \${tokenCB64}\` },
});`,
      python: `r = requests.get('https://eplug.mn/ocpi/2.2.1/cpo/locations', params={'limit': 50}, headers={'Authorization': f'Token {token_c_b64}'})`,
    },
    responses: [
      {
        status: 200,
        title: 'Locations жагсаалт',
        description: 'Location болон EVSE/Connector бүтэц',
        body: {
          data: [
            {
              country_code: 'MN',
              party_id: 'EPL',
              id: 'Zaisan1',
              publish: true,
              name: 'Зайсан Хилл Комплекс Зүүн',
              address: 'Зайсан Хилл',
              city: 'Ulaanbaatar',
              country: 'MNG',
              coordinates: { latitude: '47.8865', longitude: '106.9154' },
              evses: [
                {
                  uid: 'Zaisan1-1',
                  evse_id: 'MN*EPL*EZaisan1*1',
                  status: 'AVAILABLE',
                  capabilities: ['REMOTE_START_STOP_CAPABLE', 'RFID_READER'],
                  connectors: [
                    {
                      id: '1',
                      standard: 'GBT_DC',
                      format: 'CABLE',
                      power_type: 'DC',
                      max_voltage: 750,
                      max_amperage: 80,
                      max_electric_power: 60000,
                      tariff_ids: ['eplug-flat-900'],
                      last_updated: '2026-12-17T08:00:00Z',
                    },
                  ],
                  last_updated: '2026-12-17T08:00:00Z',
                },
              ],
              time_zone: 'Asia/Ulaanbaatar',
              last_updated: '2026-12-17T08:00:00Z',
            },
          ],
          status_code: 1000,
          timestamp: '2026-12-17T08:30:00Z',
        },
      },
    ],
  },
  {
    id: 'ocpi-tariffs',
    type: 'endpoint',
    category: 'ocpi-cpo',
    categoryLabel: 'Станц & Тариф',
    title: 'Tariffs жагсаалт',
    method: 'GET',
    path: '/2.2.1/cpo/tariffs',
    summary: 'Станцуудын цахилгааны тарифыг НӨАТ-гүй суурь үнэ + vat: 10 хэлбэрээр авна.',
    authRequired: true,
    description: 'Хэрэглэгчийн төлөх НӨАТ-тай үнэ = price × (1 + vat / 100). Цагийн бүсчлэлтэй станцад restrictions.start_time / end_time буцаана.',
    codeSnippets: {
      curl: `curl "https://eplug.mn/ocpi/2.2.1/cpo/tariffs" \\
  -H "Authorization: Token <base64(Token C)>"`,
      nodejs: `const res = await fetch('https://eplug.mn/ocpi/2.2.1/cpo/tariffs', {
  headers: { Authorization: \`Token \${tokenCB64}\` },
});`,
      python: `r = requests.get('https://eplug.mn/ocpi/2.2.1/cpo/tariffs', headers={'Authorization': f'Token {token_c_b64}'})`,
    },
    responses: [
      {
        status: 200,
        title: 'Tariffs',
        description: 'MNT валют, кВт·ц үнэ (НӨАТ-гүй + 10%)',
        body: {
          data: [
            {
              country_code: 'MN',
              party_id: 'EPL',
              id: 'eplug-flat-900',
              currency: 'MNT',
              type: 'REGULAR',
              elements: [
                {
                  price_components: [{ type: 'ENERGY', price: 818.1818, vat: 10, step_size: 1 }],
                },
              ],
              last_updated: '2026-12-17T08:00:00Z',
            },
          ],
          status_code: 1000,
          timestamp: '2026-12-17T08:30:00Z',
        },
      },
    ],
  },
  {
    id: 'ocpi-start-session',
    type: 'endpoint',
    category: 'ocpi-commands',
    categoryLabel: 'Команд & Токен',
    title: 'Цэнэглэлт эхлүүлэх',
    method: 'POST',
    path: '/2.2.1/cpo/commands/START_SESSION',
    summary: 'Хошууг алсаас идэвхжүүлнэ. Эцсийн үр дүнг response_url руу POST хийнэ.',
    authRequired: true,
    description:
      'Шууд хариу ACCEPTED ирсний дараа цэнэглэгч рүү RemoteStartTransaction илгээгдэн, бодит хариу таны response_url руу { "result": "ACCEPTED" | "REJECTED" | "TIMEOUT" } хэлбэрээр очно.',
    bodyParams: [
      { name: 'response_url', type: 'string', required: true, description: 'Командын эцсийн үр дүн хүлээн авах URL' },
      { name: 'token', type: 'object', required: true, description: 'uid, type, country_code, party_id, valid' },
      { name: 'location_id', type: 'string', required: true, description: 'Станцын ID (жишээ: Zaisan1)' },
      { name: 'evse_uid', type: 'string', required: false, description: 'EVSE UID (жишээ: Zaisan1-1)' },
      { name: 'connector_id', type: 'string', required: false, description: 'Хошууны дугаар ("1", "2")' },
      { name: 'authorization_reference', type: 'string', required: false, description: 'Таны захиалгын ID (Session/CDR дээр буцаж ирнэ)' },
    ],
    codeSnippets: {
      curl: `curl -X POST https://eplug.mn/ocpi/2.2.1/cpo/commands/START_SESSION \\
  -H "Authorization: Token <base64(Token C)>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "response_url": "https://api.partner.mn/ocpi/commands/START_SESSION/101",
    "token": {
      "country_code": "MN",
      "party_id": "CHR",
      "uid": "USR-101",
      "type": "APP_USER",
      "contract_id": "MN-CHR-101",
      "valid": true,
      "whitelist": "ALLOWED"
    },
    "location_id": "Zaisan1",
    "evse_uid": "Zaisan1-1",
    "authorization_reference": "ORD-101"
  }'`,
      nodejs: `await fetch('https://eplug.mn/ocpi/2.2.1/cpo/commands/START_SESSION', {
  method: 'POST',
  headers: { Authorization: \`Token \${tokenCB64}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    response_url: 'https://api.partner.mn/ocpi/commands/START_SESSION/101',
    token: { country_code: 'MN', party_id: 'CHR', uid: 'USR-101', type: 'APP_USER', contract_id: 'MN-CHR-101', valid: true },
    location_id: 'Zaisan1',
    evse_uid: 'Zaisan1-1',
    authorization_reference: 'ORD-101',
  }),
});`,
      python: `requests.post(
    'https://eplug.mn/ocpi/2.2.1/cpo/commands/START_SESSION',
    headers={'Authorization': f'Token {token_c_b64}'},
    json={
        'response_url': 'https://api.partner.mn/ocpi/commands/START_SESSION/101',
        'token': {'country_code': 'MN', 'party_id': 'CHR', 'uid': 'USR-101', 'type': 'APP_USER', 'valid': True},
        'location_id': 'Zaisan1',
        'evse_uid': 'Zaisan1-1',
    },
)`,
    },
    responses: [
      {
        status: 200,
        title: 'CommandResponse',
        description: 'Команд цэнэглэгч рүү илгээгдсэн',
        body: { data: { result: 'ACCEPTED', timeout: 300 }, status_code: 1000, timestamp: '2026-12-17T08:30:00Z' },
      },
    ],
  },
  {
    id: 'ocpi-stop-session',
    type: 'endpoint',
    category: 'ocpi-commands',
    categoryLabel: 'Команд & Токен',
    title: 'Цэнэглэлт зогсоох',
    method: 'POST',
    path: '/2.2.1/cpo/commands/STOP_SESSION',
    summary: 'Зөвхөн өөрийн эхлүүлсэн идэвхтэй сессийг зогсооно.',
    authRequired: true,
    description: 'Session PUT-ээр очсон session_id-г дамжуулна. Зогссоны дараа эцсийн Session болон CDR таны систем рүү илгээгдэнэ.',
    bodyParams: [
      { name: 'response_url', type: 'string', required: true, description: 'Командын үр дүн хүлээн авах URL' },
      { name: 'session_id', type: 'string', required: true, description: 'Идэвхтэй сессийн ID' },
    ],
    codeSnippets: {
      curl: `curl -X POST https://eplug.mn/ocpi/2.2.1/cpo/commands/STOP_SESSION \\
  -H "Authorization: Token <base64(Token C)>" \\
  -H "Content-Type: application/json" \\
  -d '{ "response_url": "https://api.partner.mn/ocpi/commands/STOP_SESSION/102", "session_id": "4471" }'`,
      nodejs: `await fetch('https://eplug.mn/ocpi/2.2.1/cpo/commands/STOP_SESSION', {
  method: 'POST',
  headers: { Authorization: \`Token \${tokenCB64}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ response_url: 'https://api.partner.mn/ocpi/commands/STOP_SESSION/102', session_id: '4471' }),
});`,
      python: `requests.post(
    'https://eplug.mn/ocpi/2.2.1/cpo/commands/STOP_SESSION',
    headers={'Authorization': f'Token {token_c_b64}'},
    json={'response_url': 'https://api.partner.mn/ocpi/commands/STOP_SESSION/102', 'session_id': '4471'},
)`,
    },
    responses: [
      {
        status: 200,
        title: 'CommandResponse',
        description: 'Зогсоох команд илгээгдсэн',
        body: { data: { result: 'ACCEPTED', timeout: 60 }, status_code: 1000, timestamp: '2026-12-17T08:30:00Z' },
      },
    ],
  },
  {
    id: 'ocpi-tokens',
    type: 'endpoint',
    category: 'ocpi-commands',
    categoryLabel: 'Команд & Токен',
    title: 'RFID Token бүртгэх (заавал биш)',
    badge: 'Заавал биш',
    method: 'PUT',
    path: '/2.2.1/cpo/tokens/{country_code}/{party_id}/{uid}',
    summary: 'Зөвхөн физик RFID карт ашигладаг бол бүртгэнэ. Апп-аар (START_SESSION) эхлүүлдэг бол энэ endpoint хэрэггүй.',
    authRequired: true,
    description: 'Зөвхөн хэрэглэгчид нь физик RFID картаар станц дээр шууд уншуулж цэнэглэдэг түнш ашиглана (PATCH-аар valid: false болгож хаана). Зөвхөн апп-аар эхлүүлдэг бол алгасаж болно. uid нь цэнэглэгчийн уншдаг RFID idTag-тай ижил, whitelist нь ALWAYS / ALLOWED / ALLOWED_OFFLINE байна.',
    codeSnippets: {
      curl: `curl -X PUT "https://eplug.mn/ocpi/2.2.1/cpo/tokens/MN/CHR/04A2B3C4D5?type=RFID" \\
  -H "Authorization: Token <base64(Token C)>" \\
  -H "Content-Type: application/json" \\
  -d '{ "country_code": "MN", "party_id": "CHR", "uid": "04A2B3C4D5", "type": "RFID", "contract_id": "MN-CHR-C1", "issuer": "Partner", "valid": true, "whitelist": "ALLOWED" }'`,
      nodejs: `await fetch('https://eplug.mn/ocpi/2.2.1/cpo/tokens/MN/CHR/04A2B3C4D5?type=RFID', {
  method: 'PUT',
  headers: { Authorization: \`Token \${tokenCB64}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ country_code: 'MN', party_id: 'CHR', uid: '04A2B3C4D5', type: 'RFID', contract_id: 'MN-CHR-C1', issuer: 'Partner', valid: true, whitelist: 'ALLOWED' }),
});`,
      python: `requests.put(
    'https://eplug.mn/ocpi/2.2.1/cpo/tokens/MN/CHR/04A2B3C4D5?type=RFID',
    headers={'Authorization': f'Token {token_c_b64}'},
    json={'country_code': 'MN', 'party_id': 'CHR', 'uid': '04A2B3C4D5', 'type': 'RFID', 'contract_id': 'MN-CHR-C1', 'issuer': 'Partner', 'valid': True, 'whitelist': 'ALLOWED'},
)`,
    },
    responses: [
      {
        status: 200,
        title: 'Амжилттай',
        description: 'Token хадгалагдлаа',
        body: { status_code: 1000, timestamp: '2026-12-17T08:30:00Z' },
      },
    ],
  },
  {
    id: 'ocpi-sessions',
    type: 'endpoint',
    category: 'ocpi-billing',
    categoryLabel: 'Сесс, CDR & Push',
    title: 'Sessions & CDRs татах',
    method: 'GET',
    path: '/2.2.1/cpo/sessions',
    summary: 'Push алдсан үед өөрийн хэрэглэгчдийн сесс болон CDR-уудыг date_from-оор нөхөж татна.',
    authRequired: true,
    description:
      'Ижил бүтэцтэйгээр GET /2.2.1/cpo/cdrs endpoint-оос дууссан цэнэглэлтийн эцсийн тооцоог (CDR) авна. 0.01 кВт·ц-аас бага энергитэй сесс INVALID төлөвтэй хаагдаж CDR үүсгэхгүй.',
    queryParams: [
      { name: 'date_from', type: 'string', required: false, description: 'ISO 8601 UTC эхлэх хугацаа' },
      { name: 'date_to', type: 'string', required: false, description: 'ISO 8601 UTC дуусах хугацаа' },
      { name: 'offset', type: 'number', required: false, description: 'Хуудаслалтын эхлэл' },
      { name: 'limit', type: 'number', required: false, description: 'Нэг хуудасны хэмжээ (1–100)' },
    ],
    codeSnippets: {
      curl: `curl "https://eplug.mn/ocpi/2.2.1/cpo/sessions?date_from=2026-12-01T00:00:00Z&limit=50" \\
  -H "Authorization: Token <base64(Token C)>"`,
      nodejs: `const res = await fetch('https://eplug.mn/ocpi/2.2.1/cpo/cdrs?date_from=2026-12-01T00:00:00Z', {
  headers: { Authorization: \`Token \${tokenCB64}\` },
});`,
      python: `r = requests.get('https://eplug.mn/ocpi/2.2.1/cpo/cdrs', params={'date_from': '2026-12-01T00:00:00Z'}, headers={'Authorization': f'Token {token_c_b64}'})`,
    },
    responses: [
      {
        status: 200,
        title: 'Session жишээ',
        description: 'ACTIVE сесст STATE_OF_CHARGE болон POWER хэмжилт орно',
        body: {
          data: [
            {
              country_code: 'MN',
              party_id: 'EPL',
              id: '4471',
              start_date_time: '2026-12-17T08:02:11Z',
              kwh: 18.42,
              auth_method: 'COMMAND',
              authorization_reference: 'ORD-101',
              location_id: 'Zaisan1',
              evse_uid: 'Zaisan1-1',
              connector_id: '1',
              currency: 'MNT',
              total_cost: { excl_vat: 15070.91, incl_vat: 16578 },
              charging_periods: [
                {
                  start_date_time: '2026-12-17T08:30:00Z',
                  dimensions: [
                    { type: 'STATE_OF_CHARGE', volume: 64 },
                    { type: 'POWER', volume: 58.4 },
                  ],
                },
              ],
              status: 'ACTIVE',
              last_updated: '2026-12-17T08:30:02Z',
            },
          ],
          status_code: 1000,
          timestamp: '2026-12-17T08:30:02Z',
        },
      },
    ],
  },
  {
    id: 'ocpi-push',
    type: 'guide',
    category: 'ocpi-billing',
    categoryLabel: 'Сесс, CDR & Push',
    title: 'Бидний илгээх Push хүсэлтүүд',
    summary: 'Таны 2.2.1 details-д зарласан RECEIVER хаяг руу Eplug Token B-гээр бодит цагийн мэдээллийг илгээнэ.',
    description:
      'Таны сервер хариу өгөхгүй эсвэл алдаа буцаавал 30с, 1м, 2м, 4м, 8м, 16м хүлээлтээр дахин оролдоно. Ижил сесс/CDR давхардлаас сэргийлж id-гаар idempotent хадгална уу.',
    table: {
      head: ['Үйл явдал', 'Хүсэлт', 'Агуулга'],
      rows: [
        ['Хошууны статус өөрчлөгдөх', 'PATCH {locations}/MN/EPL/{loc}/{evse}', '{ status, last_updated }'],
        ['Цэнэглэлт эхлэх', 'PUT {sessions}/MN/EPL/{session_id}', 'Бүтэн Session объект'],
        ['Цэнэглэж байх үед (~1 мин)', 'PATCH {sessions}/MN/EPL/{session_id}', '{ kwh, total_cost, charging_periods, last_updated }'],
        ['Цэнэглэлт дуусах', 'PUT {sessions}/MN/EPL/{session_id}', 'Эцсийн Session объект'],
        ['Дууссаны дараа (≥ 0.01 кВт·ц)', 'POST {cdrs}', 'Бүтэн CDR объект'],
        ['Командын үр дүн', 'POST {response_url}', '{ result }'],
      ],
    },
  },
];
