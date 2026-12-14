import type { AtomstrSource } from '../relay/types.ts';

// Active Atomstr URL/key pairs checked 2026-12-14; these are third-party mirrors.
export default [
  {
    "id": "es-el-pais",
    "name": "EL PAÍS",
    "homepage": "https://elpais.com",
    "feeds": [
      {
        "url": "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada",
        "pubkey": "b9a8bce7b78fb5693b64fc6c84213f36bbbb96c5e4e3fe2f2b3648ae76a35f0e"
      },
      {
        "url": "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/mexico/portada",
        "pubkey": "3fe9981716a32b978357861c7ebec316a78f6f6da22b2bf49ffa4707a9fb70d3"
      }
    ]
  },
  {
    "id": "es-ole",
    "name": "Olé — deportes",
    "homepage": "https://www.ole.com.ar",
    "feeds": [
      {
        "url": "https://www.ole.com.ar/rss/ultimas-noticias/",
        "pubkey": "fb61df746733b2df8dd2177b6b1e046cac6f39a372b45e5cc8019d5a6d2ff096"
      }
    ]
  },
  {
    "id": "es-la-esperanza",
    "name": "La Esperanza",
    "homepage": "https://periodicolaesperanza.com",
    "feeds": [
      {
        "url": "https://periodicolaesperanza.com/feed/",
        "pubkey": "d3b381b00ea1c0d6f5b0ef8543bcdc7438c739a3213935b49ed67b348da658ba"
      }
    ]
  },
  {
    "id": "es-acn-mexico",
    "name": "Agencia Católica de Noticias",
    "homepage": "https://acnmex.com",
    "feeds": [
      {
        "url": "https://acnmex.com/feed/",
        "pubkey": "8e3a0469035221585c045619a4207fdb6a257e6ecf22ed1aa09d29b97b0a2c96"
      }
    ]
  },
  {
    "id": "es-corta",
    "name": "CORTA",
    "homepage": "https://corta.com",
    "feeds": [
      {
        "url": "https://corta.com/feed/",
        "pubkey": "adb09d4a7818172e7d5810d52547f6e0d677996ff28b58043ac16ba90ff1527f"
      }
    ]
  },
  {
    "id": "es-bolavip-argentina",
    "name": "Bolavip Argentina — deportes",
    "homepage": "https://bolavip.com/ar",
    "feeds": [
      {
        "url": "https://bolavip.com/ar/rss/feed",
        "pubkey": "efcd3ad6a4a1a53d66c7ebb8211dc3655ea045a80e43b88f719042a81a31991a"
      }
    ]
  }
] as const satisfies readonly AtomstrSource[];
