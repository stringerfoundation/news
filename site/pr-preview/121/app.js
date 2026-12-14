// sources/es-rss.ts
var spanishRssPublishers = [
  { id: "es-bbc", name: "BBC Mundo", homepage: "https://www.bbc.com/mundo/", url: "https://feeds.bbci.co.uk/mundo/rss.xml" },
  { id: "es-dw", name: "DW Espa\xF1ol", homepage: "https://www.dw.com/es/", url: "https://rss.dw.com/rdf/rss-sp-all" },
  { id: "es-rfi", name: "RFI Espa\xF1ol", homepage: "https://www.rfi.fr/es/", url: "https://www.rfi.fr/es/rss" }
];
var SPANISH_CONTENT_PERMISSIONS = Object.freeze(Object.fromEntries(
  spanishRssPublishers.map((source) => [source.id, Object.freeze({ text: true, summaries: false, images: false })])
));
function rssPublishersForLocale(locale2) {
  return locale2 === "es" ? spanishRssPublishers : [];
}

// response.ts
var MAX_RESPONSE_BYTES = 5e6;
async function readResponseText(response, limit = MAX_RESPONSE_BYTES) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  const chunks = [];
  let received = 0;
  try {
    const declared = Number(response.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > limit) throw new Error("Source response too large");
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > limit) throw new Error("Source response too large");
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } catch (error) {
    try {
      await reader.cancel();
    } catch {
    }
    throw error;
  } finally {
    reader.releaseLock();
  }
}

// locales/fr.ts
var french = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "La Fondation Stringer met \xE0 l\u2019honneur et soutient les journalistes courageux.",
  "A reporter is killed every three days.": "Un journaliste est tu\xE9 tous les trois jours.",
  "Get involved and support them.": "Mobilisez-vous pour les soutenir.",
  "Your support matters": "Votre soutien compte",
  "Join our mailing list": "Abonnez-vous \xE0 notre liste de diffusion",
  "Sign up": "S\u2019abonner",
  "Meet us": "Venez nous rencontrer",
  "Upcoming appearances": "Nos prochaines interventions",
  "Media": "Dans les m\xE9dias",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Entretien avec Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 Les guerres les plus meurtri\xE8res au monde passent sous silence",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 Nous passons \xE0 c\xF4t\xE9 de l\u2019essentiel",
  "GitHub repository": "D\xE9p\xF4t GitHub",
  "Close": "Fermer",
  "Credits": "Cr\xE9dits",
  "Illustrative image": "Image d\u2019illustration",
  "Full attribution": "Mention compl\xE8te de l\u2019auteur",
  "No image credits to show yet.": "Aucun cr\xE9dit photographique \xE0 afficher pour le moment.",
  "Story sources": "Sources des articles",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "Les titres en anglais proviennent des flux RSS des \xE9diteurs et sont diffus\xE9s via Nostr. La plupart des autres \xE9ditions utilisent des miroirs Atomstr tiers. L\u2019\xE9dition en kiswahili utilise les flux RSS et Atom des \xE9diteurs.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "Les reportages courageux proviennent de la s\xE9lection de Stringer. Chaque titre renvoie au reportage original.",
  "Preview \xB7 {date}": "Aper\xE7u \xB7 {date}",
  "Headlines from publishers in this language.": "Titres de m\xE9dias francophones.",
  "Close menu": "Fermer le menu",
  "Open menu": "Ouvrir le menu",
  "Sources": "Sources",
  "Choose news sources": "Choisir les sources d\u2019actualit\xE9s",
  "Enable all": "Tout activer",
  "Your choices are saved in this browser.": "Vos choix sont enregistr\xE9s dans ce navigateur.",
  "{enabled} of {total} enabled": "{enabled} sur {total} activ\xE9es",
  "Search sources": "Rechercher des sources",
  "No sources selected.": "Aucune source s\xE9lectionn\xE9e.",
  "No matching sources.": "Aucune source correspondante.",
  "May require subscription": "Abonnement \xE9ventuellement requis",
  "{count} articles": "{count} articles",
  "View {count} articles": "Voir {count} articles",
  "Show fewer headlines": "Afficher moins de titres",
  "More headlines ({count})": "Plus de titres ({count})",
  "Show more headlines": "Afficher plus de titres",
  "Show more courageous stories": "Afficher plus de reportages courageux",
  "Show fewer courageous stories": "Afficher moins de reportages courageux",
  "View source for this build": "Voir la source de cette version",
  "Global headlines are currently unavailable.": "Les titres internationaux sont momentan\xE9ment indisponibles.",
  "No headlines available in this collection.": "Aucun titre disponible dans cette s\xE9lection.",
  "Loading headlines\u2026": "Chargement des titres\u2026",
  "Loading news\u2026": "Chargement des actualit\xE9s\u2026",
  "Loading courageous stories\u2026": "Chargement des reportages courageux\u2026",
  "Loading the latest published collection\u2026": "Chargement de la derni\xE8re s\xE9lection publi\xE9e\u2026",
  "Headlines unavailable.": "Titres indisponibles.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "Les reportages courageux sont indisponibles. Vous pouvez toujours consulter la s\xE9lection de Stringer ci-dessous.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "Les reportages courageux sont momentan\xE9ment indisponibles. Consultez la s\xE9lection de Stringer ci-dessous.",
  "Could not check for updates. Keeping the previously loaded collection.": "Impossible de v\xE9rifier les mises \xE0 jour. La s\xE9lection d\xE9j\xE0 charg\xE9e est conserv\xE9e.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "La s\xE9lection d\u2019actualit\xE9s est indisponible. Une nouvelle tentative sera effectu\xE9e automatiquement.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Cette \xE9dition a \xE9t\xE9 v\xE9rifi\xE9e pour la derni\xE8re fois le {time}. Les mises \xE0 jour sont indisponibles ; nouvelle tentative automatique.",
  "Local time ({zone})": "Heure locale ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Date de publication ; la source ne pr\xE9cise ni l\u2019heure ni le fuseau horaire",
  "Publication date unavailable": "Date de publication indisponible",
  "Date unavailable": "Date indisponible",
  "{source}: refresh unavailable.{retained}": "{source} : actualisation indisponible.{retained}",
  " Showing previously collected stories.": " Affichage des articles recueillis pr\xE9c\xE9demment.",
  " No stories available.": " Aucun article disponible.",
  "{count} unavailable": "{count} indisponibles",
  "{count} queued": "{count} en attente",
  "Read {title} at the original source": "Lire {title} sur la source d\u2019origine",
  "Atomstr mirror timestamp ({zone})": "Horodatage du miroir Atomstr ({zone})",
  "via {network} / Atomstr": "via {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Miroirs Atomstr ; il ne s\u2019agit pas de comptes Nostr officiels des \xE9diteurs.",
  "Image credits": "Cr\xE9dits de l\u2019image",
  "Image unavailable": "Image indisponible",
  "Automatically suggested image": "Image sugg\xE9r\xE9e automatiquement",
  "Headline images": "Images des titres",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "La r\xE9utilisation des photos des \xE9diteurs n\xE9cessite une autorisation. Nous recherchons des illustrations r\xE9utilisables.",
  "The image could not be loaded.": "Impossible de charger l\u2019image.",
  "The image is waiting to load.": "L\u2019image est en attente de chargement.",
  "Image lookup is unavailable for this headline.": "La recherche d\u2019images est indisponible pour ce titre.",
  "Available image suggestions were skipped.": "Les suggestions d\u2019images disponibles ont \xE9t\xE9 ignor\xE9es.",
  "Image search failed. {details}": "La recherche d\u2019images a \xE9chou\xE9. {details}",
  "Image search is pending.": "La recherche d\u2019images est en attente.",
  "No reusable image found for this headline.": "Aucune image r\xE9utilisable trouv\xE9e pour ce titre.",
  "Feed status": "\xC9tat des flux",
  "Unavailable sources ({count})": "Sources indisponibles ({count})",
  "Language": "Langue",
  "Skip to news": "Aller aux actualit\xE9s",
  "The Stringer Foundation home": "Accueil de The Stringer Foundation",
  "About": "\xC0 propos",
  "Contact": "Contact",
  "Get involved": "Impliquez-vous",
  "Main navigation": "Navigation principale",
  "Donate": "Faire un don",
  "Donate now": "Faire un don maintenant",
  "Home": "Accueil",
  "Mission": "Mission",
  "Who we are": "Qui sommes-nous ?",
  "Awards": "R\xE9compenses",
  "Contact us": "Nous contacter",
  "World news": "Actualit\xE9s internationales",
  "Stringer social media": "R\xE9seaux sociaux de Stringer",
  "Stringer on Nostr via Primal": "Stringer sur Nostr via Primal",
  "Stringer on Instagram": "Stringer sur Instagram",
  "Stringer on Facebook": "Stringer sur Facebook",
  "Stringer on LinkedIn": "Stringer sur LinkedIn",
  "Stringer on YouTube": "Stringer sur YouTube",
  "Stringer World News": "Actualit\xE9s mondiales de Stringer",
  "Around the world": "\xC0 travers le monde",
  "Global Newswire": "Actualit\xE9s en fran\xE7ais",
  "Courageous Stories": "Reportages courageux",
  "Headlines from global publishers.": "Titres de m\xE9dias francophones.",
  "Beyond the headlines": "Au-del\xE0 des titres",
  "Stringer's Courageous Stories": "Les reportages courageux de Stringer",
  "Reporting selected by The Stringer Foundation.": "Reportages s\xE9lectionn\xE9s par The Stringer Foundation.",
  "Explore the Stringer collection": "Explorer la s\xE9lection de Stringer",
  "Enable JavaScript to load the news collection, or": "Activez JavaScript pour charger la s\xE9lection d\u2019actualit\xE9s, ou",
  "read Courageous Stories on Stringer\u2019s website": "lisez les reportages courageux sur le site de Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "The Stringer Foundation est une organisation \xE0 but non lucratif de statut 501(c)3 qui f\xE9d\xE8re une communaut\xE9 mondiale de journalistes courageux. Son mod\xE8le d\u2019impact Journalism SOS apporte aux reporters la stabilit\xE9, la visibilit\xE9 et la s\xE9curit\xE9 essentielles \xE0 leur travail. Les Stringer Awards ambitionnent de devenir la plus prestigieuse distinction mondiale pour les journalistes. EIN : 33-4278131",
  "Support courageous journalism": "Soutenez le journalisme courageux",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Contribuez au d\xE9veloppement du journalisme courageux et \xE0 la formation de la prochaine g\xE9n\xE9ration de reporters audacieux.",
  "Footer navigation": "Navigation de pied de page",
  "Explore Stringer": "D\xE9couvrir Stringer",
  "Our mission": "Notre mission",
  "Stringer Awards": "Prix Stringer",
  "Courageous stories": "Reportages courageux",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "Les articles appartiennent \xE0 leurs \xE9diteurs d\u2019origine. Suivez chaque titre pour lire ou regarder le reportage original.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "Les images d\u2019aper\xE7u, y compris les cartes des r\xE9seaux sociaux, appartiennent \xE0 leurs ayants droit. Leur affichage n\u2019implique ni approbation ni droit de r\xE9utilisation. Droits ou retrait :",
  "English": "Fran\xE7ais",
  "Global headlines": "Titres internationaux",
  "Build": "Version",
  "Global publisher headlines and Stringer reporting in their original languages.": "Les titres des m\xE9dias internationaux et les reportages de Stringer dans leurs langues d\u2019origine.",
  "Stringer on X": "Stringer sur X",
  "Loading \xB7 {seconds} s elapsed": "Chargement \xB7 {seconds} s \xE9coul\xE9es",
  "{outcome} in {seconds} s": "{outcome} en {seconds} s",
  "{stage} Total elapsed: {seconds} s.": "{stage} Temps total \xE9coul\xE9 : {seconds} s.",
  "Latest feed load: {timing}.": "Dernier chargement des flux : {timing}.",
  "Story retrieval from news relays:": "R\xE9cup\xE9ration des articles depuis les relais d\u2019actualit\xE9s :",
  "no published stories": "aucun article publi\xE9",
  "loaded in {seconds} s": "charg\xE9 en {seconds} s",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "chargement \xB7 {seconds} s \xE9coul\xE9es \xB7 {received}/{total} articles",
  "{received}/{total} stories received after {seconds} s": "{received}/{total} articles re\xE7us apr\xE8s {seconds} s",
  "Feed status \xB7 {timing}": "\xC9tat des flux \xB7 {timing}",
  "Loaded": "Charg\xE9",
  "Failed": "\xC9chec",
  "Partial": "Partiel",
  "Checking for updates\u2026": "V\xE9rification des mises \xE0 jour\u2026",
  "Connecting to news relays\u2026": "Connexion aux relais d\u2019actualit\xE9s\u2026",
  "Verified collection. Loading published stories\u2026": "S\xE9lection v\xE9rifi\xE9e. Chargement des articles publi\xE9s\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "{received} notes publi\xE9es re\xE7ues. Nouvelle tentative pour r\xE9cup\xE9rer les {missing} notes manquantes\u2026"
};
var fr_default = french;

// locales/es.ts
var spanish = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "La Fundaci\xF3n Stringer reconoce y apoya a periodistas valientes.",
  "A reporter is killed every three days.": "Cada tres d\xEDas asesinan a un periodista.",
  "Get involved and support them.": "Participa y ap\xF3yalos.",
  "Your support matters": "Tu apoyo importa",
  "Join our mailing list": "Suscr\xEDbete a nuestra lista de correo",
  "Sign up": "Suscribirse",
  "Meet us": "Ven a conocernos",
  "Upcoming appearances": "Pr\xF3ximas participaciones",
  "Media": "En los medios",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Entrevista con Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 Las guerras m\xE1s mort\xEDferas del mundo quedan sin cobertura",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 Se nos escapa la noticia",
  "GitHub repository": "Repositorio de GitHub",
  "Close": "Cerrar",
  "Credits": "Cr\xE9ditos",
  "Illustrative image": "Imagen ilustrativa",
  "Full attribution": "Atribuci\xF3n completa",
  "No image credits to show yet.": "A\xFAn no hay cr\xE9ditos de im\xE1genes disponibles.",
  "Story sources": "Fuentes de las noticias",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "Los titulares en ingl\xE9s proceden de los canales RSS de los medios y se distribuyen por Nostr. La mayor\xEDa de las dem\xE1s ediciones usan r\xE9plicas de Atomstr de terceros. La edici\xF3n en suajili usa canales RSS y Atom de los medios.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "Los reportajes valientes proceden de la selecci\xF3n de Stringer. Cada titular enlaza al reportaje original.",
  "Preview \xB7 {date}": "Vista previa \xB7 {date}",
  "Headlines from publishers in this language.": "Titulares de medios en espa\xF1ol.",
  "Close menu": "Cerrar men\xFA",
  "Open menu": "Abrir men\xFA",
  "Sources": "Fuentes",
  "Choose news sources": "Elegir fuentes de noticias",
  "Enable all": "Activar todas",
  "Your choices are saved in this browser.": "Tus opciones se guardan en este navegador.",
  "{enabled} of {total} enabled": "{enabled} de {total} activadas",
  "Search sources": "Buscar fuentes",
  "No sources selected.": "No hay fuentes seleccionadas.",
  "No matching sources.": "No hay fuentes que coincidan.",
  "May require subscription": "Puede requerir una suscripci\xF3n",
  "{count} articles": "{count} art\xEDculos",
  "View {count} articles": "Ver {count} art\xEDculos",
  "Show fewer headlines": "Mostrar menos titulares",
  "More headlines ({count})": "M\xE1s titulares ({count})",
  "Show more headlines": "Mostrar m\xE1s titulares",
  "Show more courageous stories": "Mostrar m\xE1s reportajes valientes",
  "Show fewer courageous stories": "Mostrar menos reportajes valientes",
  "View source for this build": "Ver el c\xF3digo fuente de esta versi\xF3n",
  "Global headlines are currently unavailable.": "Los titulares internacionales no est\xE1n disponibles en este momento.",
  "No headlines available in this collection.": "No hay titulares disponibles en esta colecci\xF3n.",
  "Loading headlines\u2026": "Cargando titulares\u2026",
  "Loading news\u2026": "Cargando noticias\u2026",
  "Loading courageous stories\u2026": "Cargando reportajes valientes\u2026",
  "Loading the latest published collection\u2026": "Cargando la colecci\xF3n publicada m\xE1s reciente\u2026",
  "Headlines unavailable.": "Titulares no disponibles.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "Los reportajes valientes no est\xE1n disponibles. A\xFAn puedes visitar la colecci\xF3n de Stringer que aparece abajo.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "Los reportajes valientes no est\xE1n disponibles en este momento. Visita la colecci\xF3n de Stringer que aparece abajo.",
  "Could not check for updates. Keeping the previously loaded collection.": "No se pudieron comprobar las actualizaciones. Se conserva la colecci\xF3n cargada anteriormente.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "La colecci\xF3n de noticias no est\xE1 disponible. Lo volveremos a intentar autom\xE1ticamente.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Esta edici\xF3n se verific\xF3 por \xFAltima vez el {time}. Las actualizaciones no est\xE1n disponibles; se volver\xE1 a intentar autom\xE1ticamente.",
  "Local time ({zone})": "Hora local ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Fecha de publicaci\xF3n; la fuente no confirma la hora ni la zona horaria",
  "Publication date unavailable": "Fecha de publicaci\xF3n no disponible",
  "Date unavailable": "Fecha no disponible",
  "{source}: refresh unavailable.{retained}": "{source}: actualizaci\xF3n no disponible.{retained}",
  " Showing previously collected stories.": " Se muestran art\xEDculos recopilados anteriormente.",
  " No stories available.": " No hay art\xEDculos disponibles.",
  "{count} unavailable": "{count} no disponibles",
  "{count} queued": "{count} en cola",
  "Read {title} at the original source": "Leer {title} en la fuente original",
  "Atomstr mirror timestamp ({zone})": "Fecha y hora del espejo de Atomstr ({zone})",
  "via {network} / Atomstr": "v\xEDa {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "BBC Mundo, DW Espa\xF1ol y RFI Espa\xF1ol ofrecen canales RSS oficiales. Las dem\xE1s fuentes llegan a trav\xE9s de Atomstr, no de cuentas oficiales de los medios en Nostr.",
  "Image credits": "Cr\xE9ditos de la imagen",
  "Image unavailable": "Imagen no disponible",
  "Automatically suggested image": "Imagen sugerida autom\xE1ticamente",
  "Headline images": "Im\xE1genes de los titulares",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "Las fotos de los editores requieren permiso de reutilizaci\xF3n. Buscamos ilustraciones reutilizables.",
  "The image could not be loaded.": "No se pudo cargar la imagen.",
  "The image is waiting to load.": "La imagen est\xE1 pendiente de carga.",
  "Image lookup is unavailable for this headline.": "La b\xFAsqueda de im\xE1genes no est\xE1 disponible para este titular.",
  "Available image suggestions were skipped.": "Se omitieron las sugerencias de im\xE1genes disponibles.",
  "Image search failed. {details}": "La b\xFAsqueda de im\xE1genes fall\xF3. {details}",
  "Image search is pending.": "La b\xFAsqueda de im\xE1genes est\xE1 pendiente.",
  "No reusable image found for this headline.": "No se encontr\xF3 ninguna imagen reutilizable para este titular.",
  "Feed status": "Estado de los canales",
  "Unavailable sources ({count})": "Fuentes no disponibles ({count})",
  "Language": "Idioma",
  "Skip to news": "Ir a las noticias",
  "The Stringer Foundation home": "P\xE1gina de inicio de The Stringer Foundation",
  "About": "Qui\xE9nes somos",
  "Contact": "Contacto",
  "Get involved": "Participa",
  "Main navigation": "Navegaci\xF3n principal",
  "Donate": "Donar",
  "Donate now": "Donar ahora",
  "Home": "Inicio",
  "Mission": "Misi\xF3n",
  "Who we are": "Qui\xE9nes somos",
  "Awards": "Premios",
  "Contact us": "Contactar",
  "World news": "Noticias del mundo",
  "Stringer social media": "Redes sociales de Stringer",
  "Stringer on Nostr via Primal": "Stringer en Nostr a trav\xE9s de Primal",
  "Stringer on Instagram": "Stringer en Instagram",
  "Stringer on Facebook": "Stringer en Facebook",
  "Stringer on LinkedIn": "Stringer en LinkedIn",
  "Stringer on YouTube": "Stringer en YouTube",
  "Stringer World News": "Noticias mundiales de Stringer",
  "Around the world": "Por todo el mundo",
  "Global Newswire": "Noticias en espa\xF1ol",
  "Courageous Stories": "Reportajes valientes",
  "Headlines from global publishers.": "Titulares de medios en espa\xF1ol.",
  "Beyond the headlines": "M\xE1s all\xE1 de los titulares",
  "Stringer's Courageous Stories": "Los reportajes valientes de Stringer",
  "Reporting selected by The Stringer Foundation.": "Reportajes seleccionados por The Stringer Foundation.",
  "Explore the Stringer collection": "Explorar la colecci\xF3n de Stringer",
  "Enable JavaScript to load the news collection, or": "Activa JavaScript para cargar la colecci\xF3n de noticias, o",
  "read Courageous Stories on Stringer\u2019s website": "lee los reportajes valientes en el sitio web de Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "The Stringer Foundation es una organizaci\xF3n sin \xE1nimo de lucro con estatus 501(c)3 que lidera una comunidad mundial de periodistas valientes. Su modelo de impacto Journalism SOS brinda a los reporteros la estabilidad, la proyecci\xF3n y la seguridad que necesitan. Los Premios Stringer aspiran a ser el principal galard\xF3n mundial para periodistas. EIN: 33-4278131",
  "Support courageous journalism": "Apoya el periodismo valiente",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Contribuye a ampliar el periodismo valiente y a formar a la pr\xF3xima generaci\xF3n de periodistas audaces.",
  "Footer navigation": "Navegaci\xF3n del pie de p\xE1gina",
  "Explore Stringer": "Descubre Stringer",
  "Our mission": "Nuestra misi\xF3n",
  "Stringer Awards": "Premios Stringer",
  "Courageous stories": "Reportajes valientes",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "Los art\xEDculos pertenecen a sus medios originales. Sigue cada titular para leer o ver el reportaje original.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "Las im\xE1genes de vista previa, incluidas las tarjetas de redes sociales, pertenecen a sus titulares de derechos. Su presencia no implica respaldo ni derechos de reutilizaci\xF3n. Derechos o retirada:",
  "English": "Espa\xF1ol",
  "Global headlines": "Titulares internacionales",
  "Build": "Versi\xF3n",
  "Global publisher headlines and Stringer reporting in their original languages.": "Titulares de medios internacionales y reportajes de Stringer en sus idiomas originales.",
  "Stringer on X": "Stringer en X",
  "Loading \xB7 {seconds} s elapsed": "Cargando \xB7 {seconds} s transcurridos",
  "{outcome} in {seconds} s": "{outcome} en {seconds} s",
  "{stage} Total elapsed: {seconds} s.": "{stage} Tiempo total transcurrido: {seconds} s.",
  "Latest feed load: {timing}.": "\xDAltima carga de canales: {timing}.",
  "Story retrieval from news relays:": "Recuperaci\xF3n de art\xEDculos desde los rel\xE9s de noticias:",
  "no published stories": "no hay art\xEDculos publicados",
  "loaded in {seconds} s": "cargado en {seconds} s",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "cargando \xB7 {seconds} s transcurridos \xB7 {received}/{total} art\xEDculos",
  "{received}/{total} stories received after {seconds} s": "{received}/{total} art\xEDculos recibidos despu\xE9s de {seconds} s",
  "Feed status \xB7 {timing}": "Estado de los canales \xB7 {timing}",
  "Loaded": "Cargado",
  "Failed": "Error",
  "Partial": "Parcial",
  "Checking for updates\u2026": "Comprobando actualizaciones\u2026",
  "Connecting to news relays\u2026": "Conectando con los rel\xE9s de noticias\u2026",
  "Verified collection. Loading published stories\u2026": "Colecci\xF3n verificada. Cargando art\xEDculos publicados\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "Se recibieron {received} notas publicadas. Reintentando la recuperaci\xF3n de las {missing} notas que faltan\u2026"
};
var es_default = spanish;

// locales/ar.ts
var arabic = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "\u062A\u0643\u0631\u0651\u0645 \u0645\u0624\u0633\u0633\u0629 \u0633\u062A\u0631\u064A\u0646\u063A\u0631 \u0627\u0644\u0635\u062D\u0641\u064A\u064A\u0646 \u0627\u0644\u0634\u062C\u0639\u0627\u0646 \u0648\u062A\u062F\u0639\u0645\u0647\u0645.",
  "A reporter is killed every three days.": "\u064A\u064F\u0642\u062A\u0644 \u0635\u062D\u0641\u064A \u0643\u0644 \u062B\u0644\u0627\u062B\u0629 \u0623\u064A\u0627\u0645.",
  "Get involved and support them.": "\u0634\u0627\u0631\u0643 \u0641\u064A \u062F\u0639\u0645\u0647\u0645.",
  "Your support matters": "\u062F\u0639\u0645\u0643\u0645 \u0645\u0647\u0645",
  "Join our mailing list": "\u0627\u0634\u062A\u0631\u0643 \u0641\u064A \u0642\u0627\u0626\u0645\u062A\u0646\u0627 \u0627\u0644\u0628\u0631\u064A\u062F\u064A\u0629",
  "Sign up": "\u0627\u0634\u062A\u0631\u0643",
  "Meet us": "\u0627\u0644\u062A\u0642\u0648\u0627 \u0628\u0646\u0627",
  "Upcoming appearances": "\u0645\u0634\u0627\u0631\u0643\u0627\u062A\u0646\u0627 \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
  "Media": "\u0641\u064A \u0627\u0644\u0625\u0639\u0644\u0627\u0645",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 \u0645\u0642\u0627\u0628\u0644\u0629 \u0645\u0639 \u0643\u0631\u064A\u0633\u062A\u064A\u0627\u0646 \u0623\u0645\u0627\u0646\u0628\u0648\u0631",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 \u062D\u0631\u0648\u0628 \u0627\u0644\u0639\u0627\u0644\u0645 \u0627\u0644\u0623\u0643\u062B\u0631 \u062F\u0645\u0648\u064A\u0629 \u062A\u063A\u064A\u0628 \u0639\u0646 \u0627\u0644\u062A\u063A\u0637\u064A\u0629 \u0627\u0644\u0625\u0639\u0644\u0627\u0645\u064A\u0629",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 \u0627\u0644\u0642\u0635\u0629 \u062A\u0641\u0648\u062A\u0646\u0627",
  "GitHub repository": "\u0645\u0633\u062A\u0648\u062F\u0639 GitHub",
  "Close": "\u0625\u063A\u0644\u0627\u0642",
  "Credits": "\u0627\u0644\u0645\u0635\u0627\u062F\u0631 \u0648\u0627\u0644\u062D\u0642\u0648\u0642",
  "Illustrative image": "\u0635\u0648\u0631\u0629 \u062A\u0648\u0636\u064A\u062D\u064A\u0629",
  "Full attribution": "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0646\u0633\u0628 \u0627\u0644\u0643\u0627\u0645\u0644\u0629",
  "No image credits to show yet.": "\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u064A\u0627\u0646\u0627\u062A \u0644\u062D\u0642\u0648\u0642 \u0627\u0644\u0635\u0648\u0631 \u0644\u0639\u0631\u0636\u0647\u0627 \u0628\u0639\u062F.",
  "Story sources": "\u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u0623\u062E\u0628\u0627\u0631",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "\u062A\u0623\u062A\u064A \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629 \u0645\u0646 \u062E\u0644\u0627\u0635\u0627\u062A RSS \u0644\u0644\u0646\u0627\u0634\u0631\u064A\u0646 \u0648\u062A\u064F\u0646\u0642\u0644 \u0639\u0628\u0631 Nostr. \u0648\u062A\u0633\u062A\u062E\u062F\u0645 \u0645\u0639\u0638\u0645 \u0627\u0644\u0625\u0635\u062F\u0627\u0631\u0627\u062A \u0627\u0644\u0623\u062E\u0631\u0649 \u0645\u0631\u0627\u064A\u0627 Atomstr \u062A\u0627\u0628\u0639\u0629 \u0644\u062C\u0647\u0627\u062A \u062E\u0627\u0631\u062C\u064A\u0629. \u0648\u064A\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0625\u0635\u062F\u0627\u0631 \u0627\u0644\u0633\u0648\u0627\u062D\u064A\u0644\u064A \u062E\u0644\u0627\u0635\u0627\u062A RSS \u0648Atom \u0644\u0644\u0646\u0627\u0634\u0631\u064A\u0646.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "\u062A\u0623\u062A\u064A \u0627\u0644\u062A\u0642\u0627\u0631\u064A\u0631 \u0627\u0644\u0634\u062C\u0627\u0639\u0629 \u0645\u0646 \u0645\u062C\u0645\u0648\u0639\u0629 \u062A\u0642\u0627\u0631\u064A\u0631 \u0627\u062E\u062A\u0627\u0631\u062A\u0647\u0627 \u0633\u062A\u0631\u064A\u0646\u063A\u0631. \u0648\u064A\u0631\u0628\u0637 \u0643\u0644 \u0639\u0646\u0648\u0627\u0646 \u0628\u0627\u0644\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0623\u0635\u0644\u064A.",
  "Preview \xB7 {date}": "\u0645\u0639\u0627\u064A\u0646\u0629 \xB7 {date}",
  "Headlines from publishers in this language.": "\u0639\u0646\u0627\u0648\u064A\u0646 \u0645\u0646 \u0648\u0633\u0627\u0626\u0644 \u0625\u0639\u0644\u0627\u0645 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629.",
  "Close menu": "\u0625\u063A\u0644\u0627\u0642 \u0627\u0644\u0642\u0627\u0626\u0645\u0629",
  "Open menu": "\u0641\u062A\u062D \u0627\u0644\u0642\u0627\u0626\u0645\u0629",
  "Sources": "\u0627\u0644\u0645\u0635\u0627\u062F\u0631",
  "Choose news sources": "\u0627\u062E\u062A\u0631 \u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u0623\u062E\u0628\u0627\u0631",
  "Enable all": "\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0643\u0644",
  "Your choices are saved in this browser.": "\u062A\u064F\u062D\u0641\u064E\u0638 \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u0643 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D.",
  "{enabled} of {total} enabled": "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 {enabled} \u0645\u0646 \u0623\u0635\u0644 {total}",
  "Search sources": "\u0627\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u0635\u0627\u062F\u0631",
  "No sources selected.": "\u0644\u0645 \u064A\u062A\u0645 \u0627\u062E\u062A\u064A\u0627\u0631 \u0623\u064A \u0645\u0635\u0627\u062F\u0631.",
  "No matching sources.": "\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0635\u0627\u062F\u0631 \u0645\u0637\u0627\u0628\u0642\u0629.",
  "May require subscription": "\u0642\u062F \u064A\u062A\u0637\u0644\u0628 \u0627\u0634\u062A\u0631\u0627\u0643\u064B\u0627",
  "{count} articles": "{count} \u0645\u0642\u0627\u0644\u064B\u0627",
  "View {count} articles": "\u0639\u0631\u0636 {count} \u0645\u0642\u0627\u0644\u064B\u0627",
  "Show fewer headlines": "\u0639\u0631\u0636 \u0639\u0646\u0627\u0648\u064A\u0646 \u0623\u0642\u0644",
  "More headlines ({count})": "\u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 ({count})",
  "Global headlines are currently unavailable.": "\u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u062D\u0627\u0644\u064A\u064B\u0627.",
  "No headlines available in this collection.": "\u0644\u0627 \u062A\u062A\u0648\u0641\u0631 \u0639\u0646\u0627\u0648\u064A\u0646 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629.",
  "Loading headlines\u2026": "\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646\u2026",
  "Loading news\u2026": "\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0623\u062E\u0628\u0627\u0631\u2026",
  "Loading courageous stories\u2026": "\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062C\u0631\u064A\u0626\u0629\u2026",
  "Loading the latest published collection\u2026": "\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0623\u062D\u062F\u062B \u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0646\u0634\u0648\u0631\u0629\u2026",
  "Headlines unavailable.": "\u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "\u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062C\u0631\u064A\u0626\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629. \u0644\u0627 \u064A\u0632\u0627\u0644 \u0628\u0625\u0645\u0643\u0627\u0646\u0643 \u0632\u064A\u0627\u0631\u0629 \u0645\u062C\u0645\u0648\u0639\u0629 Stringer \u0623\u062F\u0646\u0627\u0647.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "\u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062C\u0631\u064A\u0626\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u062D\u0627\u0644\u064A\u064B\u0627. \u062A\u0641\u0636\u0651\u0644 \u0628\u0632\u064A\u0627\u0631\u0629 \u0645\u062C\u0645\u0648\u0639\u0629 Stringer \u0623\u062F\u0646\u0627\u0647.",
  "Could not check for updates. Keeping the previously loaded collection.": "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0648\u062C\u0648\u062F \u062A\u062D\u062F\u064A\u062B\u0627\u062A. \u0633\u0646\u062D\u062A\u0641\u0638 \u0628\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u062A\u064A \u062A\u0645 \u062A\u062D\u0645\u064A\u0644\u0647\u0627 \u0633\u0627\u0628\u0642\u064B\u0627.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0623\u062E\u0628\u0627\u0631 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629. \u0633\u0646\u0639\u064A\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "\u062A\u0645 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0625\u0635\u062F\u0627\u0631 \u0622\u062E\u0631 \u0645\u0631\u0629 \u0641\u064A {time}. \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u0627\u062A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629\u061B \u0633\u062A\u062A\u0645 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627.",
  "Local time ({zone})": "\u0627\u0644\u062A\u0648\u0642\u064A\u062A \u0627\u0644\u0645\u062D\u0644\u064A ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0646\u0634\u0631\u061B \u0644\u0627 \u064A\u0648\u0641\u0651\u0631 \u0627\u0644\u0645\u0635\u062F\u0631 \u0648\u0642\u062A\u064B\u0627 \u0648\u0645\u0646\u0637\u0642\u0629 \u0632\u0645\u0646\u064A\u0629 \u0645\u0624\u0643\u0651\u062F\u064A\u0646",
  "Publication date unavailable": "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0646\u0634\u0631 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D",
  "Date unavailable": "\u0627\u0644\u062A\u0627\u0631\u064A\u062E \u063A\u064A\u0631 \u0645\u062A\u0627\u062D",
  "{source}: refresh unavailable.{retained}": "{source}: \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u063A\u064A\u0631 \u0645\u062A\u0627\u062D.{retained}",
  " Showing previously collected stories.": " \u064A\u062C\u0631\u064A \u0639\u0631\u0636 \u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062A\u064A \u062C\u064F\u0645\u0639\u062A \u0633\u0627\u0628\u0642\u064B\u0627.",
  " No stories available.": " \u0644\u0627 \u062A\u062A\u0648\u0641\u0631 \u0642\u0635\u0635.",
  "{count} unavailable": "{count} \u063A\u064A\u0631 \u0645\u062A\u0627\u062D",
  "{count} queued": "{count} \u0641\u064A \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631",
  "Read {title} at the original source": "\u0627\u0642\u0631\u0623 {title} \u0641\u064A \u0627\u0644\u0645\u0635\u062F\u0631 \u0627\u0644\u0623\u0635\u0644\u064A",
  "Atomstr mirror timestamp ({zone})": "\u0648\u0642\u062A \u0627\u0644\u0646\u0634\u0631 \u0641\u064A \u0646\u0633\u062E\u0629 Atomstr ({zone})",
  "via {network} / Atomstr": "\u0639\u0628\u0631 {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "\u0646\u0633\u062E Atomstr\u061B \u0647\u0630\u0647 \u0644\u064A\u0633\u062A \u062D\u0633\u0627\u0628\u0627\u062A Nostr \u0627\u0644\u0631\u0633\u0645\u064A\u0629 \u0644\u0644\u0646\u0627\u0634\u0631\u064A\u0646.",
  "Image credits": "\u062D\u0642\u0648\u0642 \u0627\u0644\u0635\u0648\u0631\u0629",
  "Image unavailable": "\u0627\u0644\u0635\u0648\u0631\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629",
  "Automatically suggested image": "\u0635\u0648\u0631\u0629 \u0645\u0642\u062A\u0631\u062D\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627",
  "Headline images": "\u0635\u0648\u0631 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "\u062A\u062A\u0637\u0644\u0628 \u0625\u0639\u0627\u062F\u0629 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0635\u0648\u0631 \u0627\u0644\u0646\u0627\u0634\u0631\u064A\u0646 \u0625\u0630\u0646\u064B\u0627. \u0646\u0628\u062D\u062B \u0639\u0646 \u0635\u0648\u0631 \u062A\u0648\u0636\u064A\u062D\u064A\u0629 \u064A\u0645\u0643\u0646 \u0625\u0639\u0627\u062F\u0629 \u0627\u0633\u062A\u062E\u062F\u0627\u0645\u0647\u0627.",
  "The image could not be loaded.": "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629.",
  "The image is waiting to load.": "\u0627\u0644\u0635\u0648\u0631\u0629 \u0641\u064A \u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u062A\u062D\u0645\u064A\u0644.",
  "Image lookup is unavailable for this headline.": "\u0627\u0644\u0628\u062D\u062B \u0639\u0646 \u0627\u0644\u0635\u0648\u0631 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0644\u0647\u0630\u0627 \u0627\u0644\u0639\u0646\u0648\u0627\u0646.",
  "Available image suggestions were skipped.": "\u062A\u0645 \u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0645\u0642\u062A\u0631\u062D\u0629 \u0627\u0644\u0645\u062A\u0627\u062D\u0629.",
  "Image search failed. {details}": "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0628\u062D\u062B \u0639\u0646 \u0627\u0644\u0635\u0648\u0631. {details}",
  "Image search is pending.": "\u0627\u0644\u0628\u062D\u062B \u0639\u0646 \u0627\u0644\u0635\u0648\u0631 \u0642\u064A\u062F \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631.",
  "No reusable image found for this headline.": "\u0644\u0645 \u064A\u064F\u0639\u062B\u0631 \u0639\u0644\u0649 \u0635\u0648\u0631\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0644\u0647\u0630\u0627 \u0627\u0644\u0639\u0646\u0648\u0627\u0646.",
  "Feed status": "\u062D\u0627\u0644\u0629 \u0627\u0644\u062E\u0644\u0627\u0635\u0627\u062A",
  "Unavailable sources ({count})": "\u0627\u0644\u0645\u0635\u0627\u062F\u0631 \u063A\u064A\u0631 \u0627\u0644\u0645\u062A\u0627\u062D\u0629 ({count})",
  "Language": "\u0627\u0644\u0644\u063A\u0629",
  "Skip to news": "\u0627\u0646\u062A\u0642\u0644 \u0625\u0644\u0649 \u0627\u0644\u0623\u062E\u0628\u0627\u0631",
  "The Stringer Foundation home": "\u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0645\u0624\u0633\u0633\u0629 Stringer",
  "About": "\u0645\u0646 \u0646\u062D\u0646",
  "Contact": "\u0627\u062A\u0635\u0644 \u0628\u0646\u0627",
  "Get involved": "\u0634\u0627\u0631\u0643 \u0645\u0639\u0646\u0627",
  "Main navigation": "\u0627\u0644\u062A\u0646\u0642\u0644 \u0627\u0644\u0631\u0626\u064A\u0633\u064A",
  "Donate": "\u062A\u0628\u0631\u0651\u0639",
  "Donate now": "\u062A\u0628\u0631\u0651\u0639 \u0627\u0644\u0622\u0646",
  "Home": "\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
  "Mission": "\u0631\u0633\u0627\u0644\u062A\u0646\u0627",
  "Who we are": "\u0645\u0646 \u0646\u062D\u0646",
  "Awards": "\u0627\u0644\u062C\u0648\u0627\u0626\u0632",
  "Contact us": "\u0627\u062A\u0635\u0644 \u0628\u0646\u0627",
  "World news": "\u0623\u062E\u0628\u0627\u0631 \u0627\u0644\u0639\u0627\u0644\u0645",
  "Stringer social media": "\u062D\u0633\u0627\u0628\u0627\u062A Stringer \u0639\u0644\u0649 \u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A",
  "Stringer on Nostr via Primal": "Stringer \u0639\u0644\u0649 Nostr \u0639\u0628\u0631 Primal",
  "Stringer on Instagram": "Stringer \u0639\u0644\u0649 Instagram",
  "Stringer on Facebook": "Stringer \u0639\u0644\u0649 Facebook",
  "Stringer on LinkedIn": "Stringer \u0639\u0644\u0649 LinkedIn",
  "Stringer on YouTube": "Stringer \u0639\u0644\u0649 YouTube",
  "Stringer World News": "\u0623\u062E\u0628\u0627\u0631 Stringer \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u0629",
  "Around the world": "\u062D\u0648\u0644 \u0627\u0644\u0639\u0627\u0644\u0645",
  "Global Newswire": "\u0623\u062E\u0628\u0627\u0631 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
  "Courageous Stories": "\u0642\u0635\u0635 \u062C\u0631\u064A\u0626\u0629",
  "Headlines from global publishers.": "\u0639\u0646\u0627\u0648\u064A\u0646 \u0645\u0646 \u0648\u0633\u0627\u0626\u0644 \u0625\u0639\u0644\u0627\u0645 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629.",
  "Beyond the headlines": "\u0645\u0627 \u0648\u0631\u0627\u0621 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646",
  "Stringer's Courageous Stories": "\u0642\u0635\u0635 Stringer \u0627\u0644\u062C\u0631\u064A\u0626\u0629",
  "Reporting selected by The Stringer Foundation.": "\u062A\u063A\u0637\u064A\u0627\u062A \u0627\u062E\u062A\u0627\u0631\u062A\u0647\u0627 \u0645\u0624\u0633\u0633\u0629 Stringer.",
  "Explore the Stringer collection": "\u0627\u0633\u062A\u0643\u0634\u0641 \u0645\u062C\u0645\u0648\u0639\u0629 Stringer",
  "Enable JavaScript to load the news collection, or": "\u0641\u0639\u0651\u0644 JavaScript \u0644\u062A\u062D\u0645\u064A\u0644 \u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0623\u062E\u0628\u0627\u0631\u060C \u0623\u0648",
  "read Courageous Stories on Stringer\u2019s website": "\u0627\u0642\u0631\u0623 \u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062C\u0631\u064A\u0626\u0629 \u0639\u0644\u0649 \u0645\u0648\u0642\u0639 Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "\u0645\u0624\u0633\u0633\u0629 Stringer \u0645\u0646\u0638\u0645\u0629 \u063A\u064A\u0631 \u0631\u0628\u062D\u064A\u0629 \u062A\u062A\u0645\u062A\u0639 \u0628\u0648\u0636\u0639 501(c)3 \u0648\u062A\u0642\u0648\u062F \u0645\u062C\u062A\u0645\u0639\u064B\u0627 \u0639\u0627\u0644\u0645\u064A\u064B\u0627 \u0645\u0646 \u0627\u0644\u0635\u062D\u0641\u064A\u064A\u0646 \u0627\u0644\u0634\u062C\u0639\u0627\u0646. \u0648\u064A\u0648\u0641\u0631 \u0646\u0645\u0648\u0630\u062C \u0627\u0644\u0623\u062B\u0631 Journalism SOS \u0644\u0644\u0645\u0631\u0627\u0633\u0644\u064A\u0646 \u0627\u0644\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0648\u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0648\u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u0636\u0631\u0648\u0631\u064A\u0629 \u0644\u0639\u0645\u0644\u0647\u0645. \u0648\u062A\u0633\u0639\u0649 \u062C\u0648\u0627\u0626\u0632 Stringer \u0625\u0644\u0649 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0627\u0644\u062C\u0627\u0626\u0632\u0629 \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u0629 \u0627\u0644\u0623\u0628\u0631\u0632 \u0644\u0644\u0635\u062D\u0641\u064A\u064A\u0646. \u0631\u0642\u0645 \u062A\u0639\u0631\u064A\u0641 \u0635\u0627\u062D\u0628 \u0627\u0644\u0639\u0645\u0644 (EIN): 33-4278131",
  "Support courageous journalism": "\u0627\u062F\u0639\u0645 \u0627\u0644\u0635\u062D\u0627\u0641\u0629 \u0627\u0644\u062C\u0631\u064A\u0626\u0629",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "\u0633\u0627\u0647\u0645 \u0641\u064A \u062A\u0648\u0633\u064A\u0639 \u0646\u0637\u0627\u0642 \u0627\u0644\u0635\u062D\u0627\u0641\u0629 \u0627\u0644\u062C\u0631\u064A\u0626\u0629 \u0648\u0631\u0639\u0627\u064A\u0629 \u0627\u0644\u062C\u064A\u0644 \u0627\u0644\u0642\u0627\u062F\u0645 \u0645\u0646 \u0627\u0644\u0635\u062D\u0641\u064A\u064A\u0646 \u0627\u0644\u0634\u062C\u0639\u0627\u0646.",
  "Footer navigation": "\u0627\u0644\u062A\u0646\u0642\u0644 \u0641\u064A \u0627\u0644\u062A\u0630\u064A\u064A\u0644",
  "Explore Stringer": "\u0627\u0643\u062A\u0634\u0641 Stringer",
  "Our mission": "\u0631\u0633\u0627\u0644\u062A\u0646\u0627",
  "Stringer Awards": "\u062C\u0648\u0627\u0626\u0632 Stringer",
  "Courageous stories": "\u0642\u0635\u0635 \u062C\u0631\u064A\u0626\u0629",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "\u062A\u0639\u0648\u062F \u0645\u0644\u0643\u064A\u0629 \u0627\u0644\u0642\u0635\u0635 \u0625\u0644\u0649 \u0646\u0627\u0634\u0631\u064A\u0647\u0627 \u0627\u0644\u0623\u0635\u0644\u064A\u064A\u0646. \u0627\u062A\u0628\u0639 \u0643\u0644 \u0639\u0646\u0648\u0627\u0646 \u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u062A\u063A\u0637\u064A\u0629 \u0627\u0644\u0623\u0635\u0644\u064A\u0629 \u0623\u0648 \u0645\u0634\u0627\u0647\u062F\u062A\u0647\u0627.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "\u062A\u0639\u0648\u062F \u0645\u0644\u0643\u064A\u0629 \u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0645\u0639\u0631\u0648\u0636\u0629\u060C \u0628\u0645\u0627 \u0641\u064A\u0647\u0627 \u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u060C \u0625\u0644\u0649 \u0623\u0635\u062D\u0627\u0628 \u0627\u0644\u062D\u0642\u0648\u0642. \u0648\u0644\u0627 \u064A\u0639\u0646\u064A \u0639\u0631\u0636\u0647\u0627 \u062A\u0623\u064A\u064A\u062F\u064B\u0627 \u0623\u0648 \u0645\u0646\u062D\u064B\u0627 \u0644\u062D\u0642\u0648\u0642 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645. \u0644\u0644\u0627\u0633\u062A\u0641\u0633\u0627\u0631 \u0639\u0646 \u0627\u0644\u062D\u0642\u0648\u0642 \u0623\u0648 \u0637\u0644\u0628 \u0627\u0644\u0625\u0632\u0627\u0644\u0629:",
  "English": "\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629",
  "Global headlines": "\u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u0629",
  "Build": "\u0627\u0644\u0625\u0635\u062F\u0627\u0631",
  "Global publisher headlines and Stringer reporting in their original languages.": "\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0646\u0627\u0634\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u064A\u0646 \u0648\u062A\u063A\u0637\u064A\u0627\u062A Stringer \u0628\u0644\u063A\u0627\u062A\u0647\u0627 \u0627\u0644\u0623\u0635\u0644\u064A\u0629.",
  "Stringer on X": "Stringer \u0639\u0644\u0649 X",
  "Loading \xB7 {seconds} s elapsed": "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \xB7 \u0645\u0636\u062A {seconds} \u062B",
  "{outcome} in {seconds} s": "{outcome} \u062E\u0644\u0627\u0644 {seconds} \u062B",
  "{stage} Total elapsed: {seconds} s.": "{stage} \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0645\u0646\u0642\u0636\u064A: {seconds} \u062B.",
  "Latest feed load: {timing}.": "\u0623\u062D\u062F\u062B \u062A\u062D\u0645\u064A\u0644 \u0644\u0644\u062E\u0644\u0627\u0635\u0629: {timing}.",
  "Story retrieval from news relays:": "\u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0627\u0644\u0642\u0635\u0635 \u0645\u0646 \u0645\u0631\u062D\u0651\u0644\u0627\u062A \u0627\u0644\u0623\u062E\u0628\u0627\u0631:",
  "no published stories": "\u0644\u0627 \u062A\u0648\u062C\u062F \u0642\u0635\u0635 \u0645\u0646\u0634\u0648\u0631\u0629",
  "loaded in {seconds} s": "\u062A\u0645 \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u062E\u0644\u0627\u0644 {seconds} \u062B",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \xB7 \u0645\u0636\u062A {seconds} \u062B \xB7 {received}/{total} \u0642\u0635\u0629",
  "{received}/{total} stories received after {seconds} s": "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 {received}/{total} \u0642\u0635\u0629 \u0628\u0639\u062F {seconds} \u062B",
  "Feed status \xB7 {timing}": "\u062D\u0627\u0644\u0629 \u0627\u0644\u062E\u0644\u0627\u0635\u0629 \xB7 {timing}",
  "Loaded": "\u062A\u0645 \u0627\u0644\u062A\u062D\u0645\u064A\u0644",
  "Failed": "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u062D\u0645\u064A\u0644",
  "Partial": "\u062C\u0632\u0626\u064A",
  "Checking for updates\u2026": "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u0627\u062A\u2026",
  "Connecting to news relays\u2026": "\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0645\u0631\u062D\u0651\u0644\u0627\u062A \u0627\u0644\u0623\u062E\u0628\u0627\u0631\u2026",
  "Verified collection. Loading published stories\u2026": "\u062A\u0645 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629. \u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0629\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 {received} \u0645\u0644\u0627\u062D\u0638\u0629 \u0645\u0646\u0634\u0648\u0631\u0629. \u062C\u0627\u0631\u064D \u0625\u0639\u0627\u062F\u0629 \u0645\u062D\u0627\u0648\u0644\u0629 \u062C\u0644\u0628 {missing} \u0645\u0644\u0627\u062D\u0638\u0629 \u0645\u0641\u0642\u0648\u062F\u0629\u2026",
  "Show more headlines": "\u0639\u0631\u0636 \u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646",
  "Show more courageous stories": "\u0639\u0631\u0636 \u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0642\u0635\u0635 \u0627\u0644\u062C\u0631\u064A\u0626\u0629",
  "Show fewer courageous stories": "\u0639\u0631\u0636 \u0642\u0635\u0635 \u062C\u0631\u064A\u0626\u0629 \u0623\u0642\u0644",
  "View source for this build": "\u0639\u0631\u0636 \u0645\u0635\u062F\u0631 \u0647\u0630\u0627 \u0627\u0644\u0625\u0635\u062F\u0627\u0631"
};
var ar_default = arabic;

// locales/zh.ts
var chinese = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "\u65AF\u7279\u6797\u683C\u57FA\u91D1\u4F1A\u8868\u5F70\u5E76\u652F\u6301\u52C7\u6562\u7684\u8BB0\u8005\u3002",
  "A reporter is killed every three days.": "\u6BCF\u4E09\u5929\u5C31\u6709\u4E00\u540D\u8BB0\u8005\u9047\u5BB3\u3002",
  "Get involved and support them.": "\u52A0\u5165\u6211\u4EEC\uFF0C\u652F\u6301\u4ED6\u4EEC\u3002",
  "Your support matters": "\u60A8\u7684\u652F\u6301\u5F88\u91CD\u8981",
  "Join our mailing list": "\u8BA2\u9605\u6211\u4EEC\u7684\u90AE\u4EF6",
  "Sign up": "\u8BA2\u9605",
  "Meet us": "\u4E0E\u6211\u4EEC\u89C1\u9762",
  "Upcoming appearances": "\u8FD1\u671F\u6D3B\u52A8",
  "Media": "\u5A92\u4F53\u62A5\u9053",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 \u514B\u91CC\u65AF\u8482\u5B89\u5A1C\xB7\u963F\u66FC\u666E\u5C14\u8BBF\u8C08",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 \u4E16\u754C\u4E0A\u6700\u81F4\u547D\u7684\u6218\u4E89\u9C9C\u6709\u62A5\u9053",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 \u6211\u4EEC\u9519\u8FC7\u4E86\u91CD\u8981\u7684\u62A5\u9053",
  "GitHub repository": "GitHub \u4EE3\u7801\u5E93",
  "Close": "\u5173\u95ED",
  "Credits": "\u6765\u6E90\u4E0E\u7F72\u540D",
  "Illustrative image": "\u914D\u56FE",
  "Full attribution": "\u5B8C\u6574\u7F72\u540D",
  "No image credits to show yet.": "\u6682\u65E0\u56FE\u7247\u7F72\u540D\u4FE1\u606F\u3002",
  "Story sources": "\u62A5\u9053\u6765\u6E90",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "\u82F1\u6587\u7248\u7684\u65B0\u95FB\u6807\u9898\u6765\u81EA\u51FA\u7248\u673A\u6784\u7684 RSS \u8BA2\u9605\u6E90\uFF0C\u901A\u8FC7 Nostr \u5206\u53D1\u3002\u5927\u591A\u6570\u5176\u4ED6\u8BED\u8A00\u7248\u672C\u4F7F\u7528\u7B2C\u4E09\u65B9 Atomstr \u955C\u50CF\u3002\u65AF\u74E6\u5E0C\u91CC\u8BED\u7248\u4F7F\u7528\u51FA\u7248\u673A\u6784\u7684 RSS \u548C Atom \u8BA2\u9605\u6E90\u3002",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "\u52C7\u6562\u62A5\u9053\u6765\u81EA\u65AF\u7279\u6797\u683C\u7CBE\u9009\u7684\u62A5\u9053\u96C6\u3002\u70B9\u51FB\u6807\u9898\u5373\u53EF\u9605\u8BFB\u539F\u6587\u3002",
  "Preview \xB7 {date}": "\u9884\u89C8 \xB7 {date}",
  "Headlines from publishers in this language.": "\u4E2D\u6587\u5A92\u4F53\u7684\u65B0\u95FB\u6807\u9898\u3002",
  "Close menu": "\u5173\u95ED\u83DC\u5355",
  "Open menu": "\u6253\u5F00\u83DC\u5355",
  "Sources": "\u6765\u6E90",
  "Choose news sources": "\u9009\u62E9\u65B0\u95FB\u6765\u6E90",
  "Enable all": "\u5168\u90E8\u542F\u7528",
  "Your choices are saved in this browser.": "\u4F60\u7684\u9009\u62E9\u4F1A\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668\u4E2D\u3002",
  "{enabled} of {total} enabled": "\u5DF2\u542F\u7528 {enabled}/{total}",
  "Search sources": "\u641C\u7D22\u6765\u6E90",
  "No sources selected.": "\u672A\u9009\u62E9\u4EFB\u4F55\u6765\u6E90\u3002",
  "No matching sources.": "\u6CA1\u6709\u5339\u914D\u7684\u6765\u6E90\u3002",
  "May require subscription": "\u53EF\u80FD\u9700\u8981\u8BA2\u9605",
  "{count} articles": "{count} \u7BC7\u6587\u7AE0",
  "View {count} articles": "\u67E5\u770B {count} \u7BC7\u6587\u7AE0",
  "Show fewer headlines": "\u6536\u8D77\u90E8\u5206\u6807\u9898",
  "More headlines ({count})": "\u66F4\u591A\u6807\u9898\uFF08{count}\uFF09",
  "Global headlines are currently unavailable.": "\u5168\u7403\u65B0\u95FB\u6807\u9898\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u3002",
  "No headlines available in this collection.": "\u6B64\u680F\u76EE\u6682\u65E0\u65B0\u95FB\u6807\u9898\u3002",
  "Loading headlines\u2026": "\u6B63\u5728\u52A0\u8F7D\u6807\u9898\u2026",
  "Loading news\u2026": "\u6B63\u5728\u52A0\u8F7D\u65B0\u95FB\u2026",
  "Loading courageous stories\u2026": "\u6B63\u5728\u52A0\u8F7D\u52C7\u6C14\u62A5\u9053\u2026",
  "Loading the latest published collection\u2026": "\u6B63\u5728\u52A0\u8F7D\u6700\u65B0\u53D1\u5E03\u7684\u680F\u76EE\u2026",
  "Headlines unavailable.": "\u6807\u9898\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u3002",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "\u52C7\u6C14\u62A5\u9053\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u3002\u4F60\u4ECD\u53EF\u8BBF\u95EE\u4E0B\u65B9\u7684 Stringer \u680F\u76EE\u3002",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "\u52C7\u6C14\u62A5\u9053\u76EE\u524D\u65E0\u6CD5\u83B7\u53D6\u3002\u8BF7\u8BBF\u95EE\u4E0B\u65B9\u7684 Stringer \u680F\u76EE\u3002",
  "Could not check for updates. Keeping the previously loaded collection.": "\u65E0\u6CD5\u68C0\u67E5\u66F4\u65B0\u3002\u7EE7\u7EED\u663E\u793A\u5148\u524D\u52A0\u8F7D\u7684\u680F\u76EE\u3002",
  "The news collection is unavailable. We\u2019ll retry automatically.": "\u65B0\u95FB\u680F\u76EE\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u3002\u6211\u4EEC\u4F1A\u81EA\u52A8\u91CD\u8BD5\u3002",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "\u6B64\u7248\u672C\u4E0A\u6B21\u9A8C\u8BC1\u65F6\u95F4\u4E3A {time}\u3002\u66F4\u65B0\u6682\u4E0D\u53EF\u7528\uFF1B\u7CFB\u7EDF\u5C06\u81EA\u52A8\u91CD\u8BD5\u3002",
  "Local time ({zone})": "\u5F53\u5730\u65F6\u95F4\uFF08{zone}\uFF09",
  "Publication date; source does not provide a confirmed time zone and time": "\u53D1\u5E03\u65E5\u671F\uFF1B\u6765\u6E90\u672A\u63D0\u4F9B\u7ECF\u786E\u8BA4\u7684\u65F6\u523B\u548C\u65F6\u533A",
  "Publication date unavailable": "\u53D1\u5E03\u65E5\u671F\u65E0\u6CD5\u83B7\u53D6",
  "Date unavailable": "\u65E5\u671F\u65E0\u6CD5\u83B7\u53D6",
  "{source}: refresh unavailable.{retained}": "{source}\uFF1A\u65E0\u6CD5\u5237\u65B0\u3002{retained}",
  " Showing previously collected stories.": " \u6B63\u5728\u663E\u793A\u5148\u524D\u6536\u96C6\u7684\u62A5\u9053\u3002",
  " No stories available.": " \u6682\u65E0\u62A5\u9053\u3002",
  "{count} unavailable": "{count} \u4E2A\u65E0\u6CD5\u83B7\u53D6",
  "{count} queued": "{count} \u4E2A\u6392\u961F\u4E2D",
  "Read {title} at the original source": "\u524D\u5F80\u539F\u59CB\u6765\u6E90\u9605\u8BFB\u300A{title}\u300B",
  "Atomstr mirror timestamp ({zone})": "Atomstr \u955C\u50CF\u65F6\u95F4\uFF08{zone}\uFF09",
  "via {network} / Atomstr": "\u901A\u8FC7 {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Atomstr \u955C\u50CF\uFF1B\u8FD9\u4E9B\u5E76\u975E\u51FA\u7248\u65B9\u7684\u5B98\u65B9 Nostr \u8D26\u53F7\u3002",
  "Image credits": "\u56FE\u7247\u6765\u6E90",
  "Image unavailable": "\u56FE\u7247\u6682\u4E0D\u53EF\u7528",
  "Automatically suggested image": "\u81EA\u52A8\u63A8\u8350\u7684\u56FE\u7247",
  "Headline images": "\u65B0\u95FB\u6807\u9898\u914D\u56FE",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "\u4F7F\u7528\u53D1\u5E03\u8005\u7684\u7167\u7247\u9700\u8981\u83B7\u5F97\u518D\u5229\u7528\u8BB8\u53EF\u3002\u6211\u4EEC\u4F1A\u5BFB\u627E\u53EF\u518D\u5229\u7528\u7684\u914D\u56FE\u3002",
  "The image could not be loaded.": "\u65E0\u6CD5\u52A0\u8F7D\u56FE\u7247\u3002",
  "The image is waiting to load.": "\u56FE\u7247\u6B63\u5728\u7B49\u5F85\u52A0\u8F7D\u3002",
  "Image lookup is unavailable for this headline.": "\u65E0\u6CD5\u4E3A\u6B64\u6807\u9898\u641C\u7D22\u56FE\u7247\u3002",
  "Available image suggestions were skipped.": "\u5DF2\u8DF3\u8FC7\u53EF\u7528\u7684\u63A8\u8350\u56FE\u7247\u3002",
  "Image search failed. {details}": "\u56FE\u7247\u641C\u7D22\u5931\u8D25\u3002{details}",
  "Image search is pending.": "\u56FE\u7247\u641C\u7D22\u5C1A\u672A\u5B8C\u6210\u3002",
  "No reusable image found for this headline.": "\u672A\u627E\u5230\u53EF\u7528\u4E8E\u8FD9\u6761\u65B0\u95FB\u6807\u9898\u7684\u56FE\u7247\u3002",
  "Feed status": "\u4FE1\u606F\u6E90\u72B6\u6001",
  "Unavailable sources ({count})": "\u65E0\u6CD5\u83B7\u53D6\u7684\u6765\u6E90\uFF08{count}\uFF09",
  "Language": "\u8BED\u8A00",
  "Skip to news": "\u8DF3\u8F6C\u5230\u65B0\u95FB",
  "The Stringer Foundation home": "Stringer \u57FA\u91D1\u4F1A\u4E3B\u9875",
  "About": "\u5173\u4E8E\u6211\u4EEC",
  "Contact": "\u8054\u7CFB\u6211\u4EEC",
  "Get involved": "\u53C2\u4E0E\u5176\u4E2D",
  "Main navigation": "\u4E3B\u5BFC\u822A",
  "Donate": "\u6350\u8D60",
  "Donate now": "\u7ACB\u5373\u6350\u8D60",
  "Home": "\u4E3B\u9875",
  "Mission": "\u4F7F\u547D",
  "Who we are": "\u5173\u4E8E\u6211\u4EEC",
  "Awards": "\u5956\u9879",
  "Contact us": "\u8054\u7CFB\u6211\u4EEC",
  "World news": "\u4E16\u754C\u65B0\u95FB",
  "Stringer social media": "Stringer \u793E\u4EA4\u5A92\u4F53",
  "Stringer on Nostr via Primal": "Stringer \u7684 Primal Nostr \u8D26\u53F7",
  "Stringer on Instagram": "Stringer \u7684 Instagram \u8D26\u53F7",
  "Stringer on Facebook": "Stringer \u7684 Facebook \u8D26\u53F7",
  "Stringer on LinkedIn": "Stringer \u7684 LinkedIn \u8D26\u53F7",
  "Stringer on YouTube": "Stringer \u7684 YouTube \u9891\u9053",
  "Stringer World News": "Stringer \u4E16\u754C\u65B0\u95FB",
  "Around the world": "\u73AF\u7403\u65B0\u95FB",
  "Global Newswire": "\u4E2D\u6587\u65B0\u95FB",
  "Courageous Stories": "\u52C7\u6C14\u62A5\u9053",
  "Headlines from global publishers.": "\u4E2D\u6587\u5A92\u4F53\u7684\u65B0\u95FB\u6807\u9898\u3002",
  "Beyond the headlines": "\u6807\u9898\u4E4B\u5916",
  "Stringer's Courageous Stories": "Stringer \u7684\u52C7\u6C14\u62A5\u9053",
  "Reporting selected by The Stringer Foundation.": "\u7531 Stringer \u57FA\u91D1\u4F1A\u7CBE\u9009\u7684\u62A5\u9053\u3002",
  "Explore the Stringer collection": "\u6D4F\u89C8 Stringer \u680F\u76EE",
  "Enable JavaScript to load the news collection, or": "\u542F\u7528 JavaScript \u4EE5\u52A0\u8F7D\u65B0\u95FB\u680F\u76EE\uFF0C\u6216",
  "read Courageous Stories on Stringer\u2019s website": "\u524D\u5F80 Stringer \u7F51\u7AD9\u9605\u8BFB\u52C7\u6C14\u62A5\u9053",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "Stringer \u57FA\u91D1\u4F1A\u662F\u4E00\u5BB6\u62E5\u6709\u7F8E\u56FD 501(c)3 \u8D44\u683C\u7684\u975E\u8425\u5229\u7EC4\u7EC7\uFF0C\u9886\u5BFC\u7740\u4E00\u4E2A\u7531\u52C7\u6562\u8BB0\u8005\u7EC4\u6210\u7684\u5168\u7403\u793E\u7FA4\u3002\u5176 Journalism SOS \u5F71\u54CD\u529B\u6A21\u5F0F\u4E3A\u8BB0\u8005\u63D0\u4F9B\u81F3\u5173\u91CD\u8981\u7684\u7A33\u5B9A\u6027\u3001\u4F20\u64AD\u652F\u6301\u548C\u5B89\u5168\u4FDD\u969C\u3002Stringer \u5956\u65E8\u5728\u6210\u4E3A\u5168\u7403\u6700\u5177\u58F0\u671B\u7684\u8BB0\u8005\u5956\u9879\u3002\u96C7\u4E3B\u8BC6\u522B\u53F7\uFF08EIN\uFF09\uFF1A33-4278131",
  "Support courageous journalism": "\u652F\u6301\u52C7\u6562\u7684\u65B0\u95FB\u62A5\u9053",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "\u652F\u6301\u52C7\u6562\u65B0\u95FB\u4E8B\u4E1A\u7684\u53D1\u5C55\uFF0C\u57F9\u80B2\u65B0\u4E00\u4EE3\u52C7\u6562\u7684\u8BB0\u8005\u3002",
  "Footer navigation": "\u9875\u811A\u5BFC\u822A",
  "Explore Stringer": "\u4E86\u89E3 Stringer",
  "Our mission": "\u6211\u4EEC\u7684\u4F7F\u547D",
  "Stringer Awards": "Stringer \u5956\u9879",
  "Courageous stories": "\u52C7\u6C14\u62A5\u9053",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "\u62A5\u9053\u7248\u6743\u5F52\u539F\u59CB\u51FA\u7248\u65B9\u6240\u6709\u3002\u70B9\u51FB\u6807\u9898\u5373\u53EF\u9605\u8BFB\u6216\u89C2\u770B\u539F\u59CB\u62A5\u9053\u3002",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "\u9884\u89C8\u56FE\u7247\uFF08\u5305\u62EC\u793E\u4EA4\u5A92\u4F53\u5361\u7247\uFF09\u7684\u6743\u5229\u5F52\u5176\u6301\u6709\u8005\u6240\u6709\u3002\u5C55\u793A\u56FE\u7247\u4E0D\u4EE3\u8868\u8BA4\u53EF\uFF0C\u4E5F\u4E0D\u6388\u4E88\u8F6C\u8F7D\u6743\u3002\u5982\u9700\u54A8\u8BE2\u6743\u5229\u6216\u7533\u8BF7\u79FB\u9664\uFF0C\u8BF7\u8054\u7CFB\uFF1A",
  "English": "\u82F1\u8BED",
  "Global headlines": "\u5168\u7403\u65B0\u95FB\u6807\u9898",
  "Build": "\u7248\u672C",
  "Global publisher headlines and Stringer reporting in their original languages.": "\u5168\u7403\u51FA\u7248\u65B9\u7684\u65B0\u95FB\u6807\u9898\u53CA Stringer \u4EE5\u539F\u8BED\u8A00\u53D1\u5E03\u7684\u62A5\u9053\u3002",
  "Stringer on X": "Stringer \u7684 X \u8D26\u53F7",
  "Loading \xB7 {seconds} s elapsed": "\u6B63\u5728\u52A0\u8F7D \xB7 \u5DF2\u7528\u65F6 {seconds} \u79D2",
  "{outcome} in {seconds} s": "{outcome}\uFF0C\u7528\u65F6 {seconds} \u79D2",
  "{stage} Total elapsed: {seconds} s.": "{stage} \u603B\u7528\u65F6\uFF1A{seconds} \u79D2\u3002",
  "Latest feed load: {timing}.": "\u6700\u8FD1\u4E00\u6B21\u4FE1\u606F\u6E90\u52A0\u8F7D\uFF1A{timing}\u3002",
  "Story retrieval from news relays:": "\u4ECE\u65B0\u95FB\u4E2D\u7EE7\u83B7\u53D6\u62A5\u9053\uFF1A",
  "no published stories": "\u6CA1\u6709\u5DF2\u53D1\u5E03\u7684\u62A5\u9053",
  "loaded in {seconds} s": "\u7528\u65F6 {seconds} \u79D2\u52A0\u8F7D\u5B8C\u6210",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "\u6B63\u5728\u52A0\u8F7D \xB7 \u5DF2\u7528\u65F6 {seconds} \u79D2 \xB7 \u5DF2\u6536\u5230 {received}/{total} \u7BC7\u62A5\u9053",
  "{received}/{total} stories received after {seconds} s": "{seconds} \u79D2\u540E\u6536\u5230 {received}/{total} \u7BC7\u62A5\u9053",
  "Feed status \xB7 {timing}": "\u4FE1\u606F\u6E90\u72B6\u6001 \xB7 {timing}",
  "Loaded": "\u5DF2\u52A0\u8F7D",
  "Failed": "\u5931\u8D25",
  "Partial": "\u90E8\u5206\u5B8C\u6210",
  "Checking for updates\u2026": "\u6B63\u5728\u68C0\u67E5\u66F4\u65B0\u2026",
  "Connecting to news relays\u2026": "\u6B63\u5728\u8FDE\u63A5\u65B0\u95FB\u4E2D\u7EE7\u2026",
  "Verified collection. Loading published stories\u2026": "\u5DF2\u9A8C\u8BC1\u680F\u76EE\u3002\u6B63\u5728\u52A0\u8F7D\u5DF2\u53D1\u5E03\u7684\u62A5\u9053\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "\u5DF2\u6536\u5230 {received} \u6761\u5DF2\u53D1\u5E03\u7684\u6D88\u606F\u3002\u6B63\u5728\u91CD\u8BD5\u83B7\u53D6\u7F3A\u5931\u7684 {missing} \u6761\u6D88\u606F\u2026",
  "Show more headlines": "\u663E\u793A\u66F4\u591A\u65B0\u95FB\u6807\u9898",
  "Show more courageous stories": "\u663E\u793A\u66F4\u591A\u52C7\u6C14\u62A5\u9053",
  "Show fewer courageous stories": "\u6536\u8D77\u90E8\u5206\u52C7\u6C14\u62A5\u9053",
  "View source for this build": "\u67E5\u770B\u6B64\u7248\u672C\u7684\u6E90\u4EE3\u7801"
};
var zh_default = chinese;

// locales/ru.ts
var russian = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "\u0424\u043E\u043D\u0434 Stringer \u043E\u0442\u043C\u0435\u0447\u0430\u0435\u0442 \u0438 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u0441\u043C\u0435\u043B\u044B\u0445 \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442\u043E\u0432.",
  "A reporter is killed every three days.": "\u041A\u0430\u0436\u0434\u044B\u0435 \u0442\u0440\u0438 \u0434\u043D\u044F \u043F\u043E\u0433\u0438\u0431\u0430\u0435\u0442 \u043E\u0434\u0438\u043D \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442.",
  "Get involved and support them.": "\u041F\u0440\u0438\u0441\u043E\u0435\u0434\u0438\u043D\u044F\u0439\u0442\u0435\u0441\u044C \u0438 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0442\u0435 \u0438\u0445.",
  "Your support matters": "\u0412\u0430\u0448\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0430 \u0432\u0430\u0436\u043D\u0430",
  "Join our mailing list": "\u041F\u043E\u0434\u043F\u0438\u0448\u0438\u0442\u0435\u0441\u044C \u043D\u0430 \u043D\u0430\u0448\u0443 \u0440\u0430\u0441\u0441\u044B\u043B\u043A\u0443",
  "Sign up": "\u041F\u043E\u0434\u043F\u0438\u0441\u0430\u0442\u044C\u0441\u044F",
  "Meet us": "\u0412\u0441\u0442\u0440\u0435\u0442\u044C\u0442\u0435\u0441\u044C \u0441 \u043D\u0430\u043C\u0438",
  "Upcoming appearances": "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0432\u044B\u0441\u0442\u0443\u043F\u043B\u0435\u043D\u0438\u044F",
  "Media": "\u0412 \u0421\u041C\u0418",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 \u0418\u043D\u0442\u0435\u0440\u0432\u044C\u044E \u0441 \u041A\u0440\u0438\u0441\u0442\u0438\u0430\u043D \u0410\u043C\u0430\u043D\u043F\u0443\u0440",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 \u0421\u0430\u043C\u044B\u0435 \u0441\u043C\u0435\u0440\u0442\u043E\u043D\u043E\u0441\u043D\u044B\u0435 \u0432\u043E\u0439\u043D\u044B \u043C\u0438\u0440\u0430 \u043E\u0441\u0442\u0430\u044E\u0442\u0441\u044F \u0431\u0435\u0437 \u043E\u0441\u0432\u0435\u0449\u0435\u043D\u0438\u044F",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 \u041C\u044B \u0443\u043F\u0443\u0441\u043A\u0430\u0435\u043C \u0433\u043B\u0430\u0432\u043D\u043E\u0435",
  "GitHub repository": "\u0420\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439 GitHub",
  "Close": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
  "Credits": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u0438 \u0430\u0432\u0442\u043E\u0440\u044B",
  "Illustrative image": "\u0418\u043B\u043B\u044E\u0441\u0442\u0440\u0430\u0446\u0438\u044F",
  "Full attribution": "\u041F\u043E\u043B\u043D\u044B\u0435 \u0441\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043E\u0431 \u0430\u0432\u0442\u043E\u0440\u0441\u0442\u0432\u0435",
  "No image credits to show yet.": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0441\u0432\u0435\u0434\u0435\u043D\u0438\u0439 \u043E\u0431 \u0430\u0432\u0442\u043E\u0440\u0430\u0445 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439.",
  "Story sources": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u0439 \u043B\u0435\u043D\u0442\u044B \u043F\u043E\u0441\u0442\u0443\u043F\u0430\u044E\u0442 \u0438\u0437 RSS-\u043A\u0430\u043D\u0430\u043B\u043E\u0432 \u0438\u0437\u0434\u0430\u043D\u0438\u0439 \u0447\u0435\u0440\u0435\u0437 Nostr. \u0411\u043E\u043B\u044C\u0448\u0438\u043D\u0441\u0442\u0432\u043E \u0434\u0440\u0443\u0433\u0438\u0445 \u044F\u0437\u044B\u043A\u043E\u0432\u044B\u0445 \u0432\u0435\u0440\u0441\u0438\u0439 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442 \u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u0435 \u0437\u0435\u0440\u043A\u0430\u043B\u0430 Atomstr. \u0412\u0435\u0440\u0441\u0438\u044F \u043D\u0430 \u0441\u0443\u0430\u0445\u0438\u043B\u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 RSS- \u0438 Atom-\u043A\u0430\u043D\u0430\u043B\u044B \u0438\u0437\u0434\u0430\u043D\u0438\u0439.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "\u0412 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438\xBB \u0441\u043E\u0431\u0440\u0430\u043D\u044B \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B, \u043E\u0442\u043E\u0431\u0440\u0430\u043D\u043D\u044B\u0435 Stringer. \u041A\u0430\u0436\u0434\u044B\u0439 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u0432\u0435\u0434\u0451\u0442 \u043A \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u0443.",
  "Preview \xB7 {date}": "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \xB7 {date}",
  "Headlines from publishers in this language.": "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0440\u0443\u0441\u0441\u043A\u043E\u044F\u0437\u044B\u0447\u043D\u044B\u0445 \u0421\u041C\u0418.",
  "Close menu": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043C\u0435\u043D\u044E",
  "Open menu": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043C\u0435\u043D\u044E",
  "Sources": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438",
  "Choose news sources": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u043D\u043E\u0432\u043E\u0441\u0442\u0435\u0439",
  "Enable all": "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0432\u0441\u0435",
  "Your choices are saved in this browser.": "\u0412\u0430\u0448 \u0432\u044B\u0431\u043E\u0440 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u0432 \u044D\u0442\u043E\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435.",
  "{enabled} of {total} enabled": "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E: {enabled} \u0438\u0437 {total}",
  "Search sources": "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430\u043C",
  "No sources selected.": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D\u044B.",
  "No matching sources.": "\u041F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0445 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u043E\u0432 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  "May require subscription": "\u0414\u043B\u044F \u0447\u0442\u0435\u043D\u0438\u044F \u043C\u043E\u0436\u0435\u0442 \u043F\u043E\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u044C\u0441\u044F \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430",
  "{count} articles": "{count} \u0441\u0442\u0430\u0442\u0435\u0439",
  "View {count} articles": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u0442\u0430\u0442\u044C\u0438: {count}",
  "Show fewer headlines": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043C\u0435\u043D\u044C\u0448\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u043E\u0432",
  "More headlines ({count})": "\u0415\u0449\u0451 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 ({count})",
  "Global headlines are currently unavailable.": "\u041C\u0438\u0440\u043E\u0432\u044B\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B.",
  "No headlines available in this collection.": "\u0412 \u044D\u0442\u043E\u0439 \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0435 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u043E\u0432.",
  "Loading headlines\u2026": "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438\u2026",
  "Loading news\u2026": "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u043D\u043E\u0432\u043E\u0441\u0442\u0438\u2026",
  "Loading courageous stories\u2026": "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u0441\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438\u2026",
  "Loading the latest published collection\u2026": "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u044E\u044E \u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u0443\u044E \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443\u2026",
  "Headlines unavailable.": "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B. \u0412\u044B \u0432\u0441\u0451 \u0435\u0449\u0451 \u043C\u043E\u0436\u0435\u0442\u0435 \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443 Stringer \u043D\u0438\u0436\u0435.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443 Stringer \u043D\u0438\u0436\u0435.",
  "Could not check for updates. Keeping the previously loaded collection.": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F. \u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u043C \u0440\u0430\u043D\u0435\u0435 \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u0443\u044E \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "\u041F\u043E\u0434\u0431\u043E\u0440\u043A\u0430 \u043D\u043E\u0432\u043E\u0441\u0442\u0435\u0439 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430. \u041C\u044B \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u043C \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "\u042D\u0442\u0430 \u0432\u0435\u0440\u0441\u0438\u044F \u0432 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0440\u0430\u0437 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u043B\u0430\u0441\u044C {time}. \u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B; \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u0430\u044F \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u0431\u0443\u0434\u0435\u0442 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438.",
  "Local time ({zone})": "\u041C\u0435\u0441\u0442\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "\u0414\u0430\u0442\u0430 \u043F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u0438; \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u043D\u0435 \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u044B\u0435 \u0432\u0440\u0435\u043C\u044F \u0438 \u0447\u0430\u0441\u043E\u0432\u043E\u0439 \u043F\u043E\u044F\u0441",
  "Publication date unavailable": "\u0414\u0430\u0442\u0430 \u043F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430",
  "Date unavailable": "\u0414\u0430\u0442\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430",
  "{source}: refresh unavailable.{retained}": "{source}: \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E.{retained}",
  " Showing previously collected stories.": " \u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u043C \u0440\u0430\u043D\u0435\u0435 \u0441\u043E\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B.",
  " No stories available.": " \u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B.",
  "{count} unavailable": "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E: {count}",
  "{count} queued": "\u0412 \u043E\u0447\u0435\u0440\u0435\u0434\u0438: {count}",
  "Read {title} at the original source": "\u0427\u0438\u0442\u0430\u0442\u044C \xAB{title}\xBB \u0432 \u043F\u0435\u0440\u0432\u043E\u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0435",
  "Atomstr mirror timestamp ({zone})": "\u0412\u0440\u0435\u043C\u044F \u0432 \u0437\u0435\u0440\u043A\u0430\u043B\u0435 Atomstr ({zone})",
  "via {network} / Atomstr": "\u0447\u0435\u0440\u0435\u0437 {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "\u0417\u0435\u0440\u043A\u0430\u043B\u0430 Atomstr; \u044D\u0442\u043E \u043D\u0435 \u043E\u0444\u0438\u0446\u0438\u0430\u043B\u044C\u043D\u044B\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B \u0438\u0437\u0434\u0430\u0442\u0435\u043B\u0435\u0439 \u0432 Nostr.",
  "Image credits": "\u0421\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043E\u0431 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0438",
  "Image unavailable": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E",
  "Automatically suggested image": "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435",
  "Headline images": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u043A \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430\u043C",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "\u0414\u043B\u044F \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u044F \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u0439 \u0438\u0437\u0434\u0430\u0442\u0435\u043B\u0435\u0439 \u043D\u0443\u0436\u043D\u043E \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0435. \u041C\u044B \u0438\u0449\u0435\u043C \u0438\u043B\u043B\u044E\u0441\u0442\u0440\u0430\u0446\u0438\u0438, \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D\u043D\u044B\u0435 \u0434\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0433\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u044F.",
  "The image could not be loaded.": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435.",
  "The image is waiting to load.": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438.",
  "Image lookup is unavailable for this headline.": "\u041F\u043E\u0438\u0441\u043A \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
  "Available image suggestions were skipped.": "\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u044B \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439 \u0431\u044B\u043B\u0438 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u044B.",
  "Image search failed. {details}": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043F\u043E\u0438\u0441\u043A \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439. {details}",
  "Image search is pending.": "\u041F\u043E\u0438\u0441\u043A \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439 \u0435\u0449\u0451 \u043D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D.",
  "No reusable image found for this headline.": "\u041F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0435\u0435 \u0434\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0433\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u044F \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  "Feed status": "\u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043B\u0435\u043D\u0442\u044B",
  "Unavailable sources ({count})": "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 ({count})",
  "Language": "\u042F\u0437\u044B\u043A",
  "Skip to news": "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u043A \u043D\u043E\u0432\u043E\u0441\u0442\u044F\u043C",
  "The Stringer Foundation home": "\u0413\u043B\u0430\u0432\u043D\u0430\u044F \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 The Stringer Foundation",
  "About": "\u041E \u043D\u0430\u0441",
  "Contact": "\u041A\u043E\u043D\u0442\u0430\u043A\u0442\u044B",
  "Get involved": "\u041F\u0440\u0438\u0441\u043E\u0435\u0434\u0438\u043D\u0438\u0442\u044C\u0441\u044F",
  "Main navigation": "\u041E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F",
  "Donate": "\u041F\u043E\u0436\u0435\u0440\u0442\u0432\u043E\u0432\u0430\u0442\u044C",
  "Donate now": "\u0421\u0434\u0435\u043B\u0430\u0442\u044C \u043F\u043E\u0436\u0435\u0440\u0442\u0432\u043E\u0432\u0430\u043D\u0438\u0435",
  "Home": "\u0413\u043B\u0430\u0432\u043D\u0430\u044F",
  "Mission": "\u041D\u0430\u0448\u0430 \u043C\u0438\u0441\u0441\u0438\u044F",
  "Who we are": "\u041E \u043D\u0430\u0441",
  "Awards": "\u041D\u0430\u0433\u0440\u0430\u0434\u044B",
  "Contact us": "\u0421\u0432\u044F\u0437\u0430\u0442\u044C\u0441\u044F \u0441 \u043D\u0430\u043C\u0438",
  "World news": "\u041C\u0438\u0440\u043E\u0432\u044B\u0435 \u043D\u043E\u0432\u043E\u0441\u0442\u0438",
  "Stringer social media": "\u0421\u043E\u0446\u0438\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u0435\u0442\u0438 Stringer",
  "Stringer on Nostr via Primal": "Stringer \u0432 Nostr \u0447\u0435\u0440\u0435\u0437 Primal",
  "Stringer on Instagram": "Stringer \u0432 Instagram",
  "Stringer on Facebook": "Stringer \u0432 Facebook",
  "Stringer on LinkedIn": "Stringer \u0432 LinkedIn",
  "Stringer on YouTube": "Stringer \u043D\u0430 YouTube",
  "Stringer World News": "\u041C\u0438\u0440\u043E\u0432\u044B\u0435 \u043D\u043E\u0432\u043E\u0441\u0442\u0438 Stringer",
  "Around the world": "\u0421\u043E \u0432\u0441\u0435\u0433\u043E \u043C\u0438\u0440\u0430",
  "Global Newswire": "\u041D\u043E\u0432\u043E\u0441\u0442\u0438 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C",
  "Courageous Stories": "\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438",
  "Headlines from global publishers.": "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0440\u0443\u0441\u0441\u043A\u043E\u044F\u0437\u044B\u0447\u043D\u044B\u0445 \u0421\u041C\u0418.",
  "Beyond the headlines": "\u0417\u0430 \u043F\u0440\u0435\u0434\u0435\u043B\u0430\u043C\u0438 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u043E\u0432",
  "Stringer's Courageous Stories": "\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438 Stringer",
  "Reporting selected by The Stringer Foundation.": "\u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B, \u043E\u0442\u043E\u0431\u0440\u0430\u043D\u043D\u044B\u0435 The Stringer Foundation.",
  "Explore the Stringer collection": "\u041F\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443 Stringer",
  "Enable JavaScript to load the news collection, or": "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u0435 JavaScript, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443 \u043D\u043E\u0432\u043E\u0441\u0442\u0435\u0439, \u0438\u043B\u0438",
  "read Courageous Stories on Stringer\u2019s website": "\u0447\u0438\u0442\u0430\u0439\u0442\u0435 \u0441\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438 \u043D\u0430 \u0441\u0430\u0439\u0442\u0435 Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "The Stringer Foundation \u2014 \u043D\u0435\u043A\u043E\u043C\u043C\u0435\u0440\u0447\u0435\u0441\u043A\u0430\u044F \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0441\u043E \u0441\u0442\u0430\u0442\u0443\u0441\u043E\u043C 501(c)3, \u043A\u043E\u0442\u043E\u0440\u0430\u044F \u0432\u043E\u0437\u0433\u043B\u0430\u0432\u043B\u044F\u0435\u0442 \u043C\u0438\u0440\u043E\u0432\u043E\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u0441\u0442\u0432\u043E \u0441\u043C\u0435\u043B\u044B\u0445 \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442\u043E\u0432. \u0415\u0451 \u043C\u043E\u0434\u0435\u043B\u044C \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438 Journalism SOS \u043F\u043E\u043C\u043E\u0433\u0430\u0435\u0442 \u0440\u0435\u043F\u043E\u0440\u0442\u0451\u0440\u0430\u043C \u043E\u0431\u0440\u0435\u0441\u0442\u0438 \u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0443\u044E \u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u043E\u0441\u0442\u044C, \u0440\u0430\u0441\u0448\u0438\u0440\u0438\u0442\u044C \u043E\u0445\u0432\u0430\u0442 \u0430\u0443\u0434\u0438\u0442\u043E\u0440\u0438\u0438 \u0438 \u043E\u0431\u0435\u0441\u043F\u0435\u0447\u0438\u0442\u044C \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C. \u041F\u0440\u0435\u043C\u0438\u044F Stringer Awards \u0441\u0442\u0440\u0435\u043C\u0438\u0442\u0441\u044F \u0441\u0442\u0430\u0442\u044C \u0433\u043B\u0430\u0432\u043D\u043E\u0439 \u043C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u043E\u0439 \u043D\u0430\u0433\u0440\u0430\u0434\u043E\u0439 \u0434\u043B\u044F \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442\u043E\u0432. EIN: 33-4278131",
  "Support courageous journalism": "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0442\u0435 \u0441\u043C\u0435\u043B\u0443\u044E \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442\u0438\u043A\u0443",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "\u041F\u043E\u043C\u043E\u0433\u0438\u0442\u0435 \u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0442\u044C \u0441\u043C\u0435\u043B\u0443\u044E \u0436\u0443\u0440\u043D\u0430\u043B\u0438\u0441\u0442\u0438\u043A\u0443 \u0438 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C \u043D\u043E\u0432\u043E\u0435 \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435 \u043E\u0442\u0432\u0430\u0436\u043D\u044B\u0445 \u0440\u0435\u043F\u043E\u0440\u0442\u0451\u0440\u043E\u0432.",
  "Footer navigation": "\u041D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F \u0432 \u043D\u0438\u0436\u043D\u0435\u0439 \u0447\u0430\u0441\u0442\u0438 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B",
  "Explore Stringer": "\u0423\u0437\u043D\u0430\u0439\u0442\u0435 \u043E Stringer",
  "Our mission": "\u041D\u0430\u0448\u0430 \u043C\u0438\u0441\u0441\u0438\u044F",
  "Stringer Awards": "\u041D\u0430\u0433\u0440\u0430\u0434\u044B Stringer",
  "Courageous stories": "\u0421\u043C\u0435\u043B\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0438",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "\u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u043F\u0440\u0438\u043D\u0430\u0434\u043B\u0435\u0436\u0430\u0442 \u0438\u0445 \u0438\u0437\u0434\u0430\u0442\u0435\u043B\u044F\u043C. \u041F\u0435\u0440\u0435\u0439\u0434\u0438\u0442\u0435 \u043F\u043E \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0438\u043B\u0438 \u043F\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0434\u043B\u044F \u043F\u0440\u0435\u0434\u0432\u0430\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430, \u0432 \u0442\u043E\u043C \u0447\u0438\u0441\u043B\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0438\u0437 \u0441\u043E\u0446\u0441\u0435\u0442\u0435\u0439, \u043F\u0440\u0438\u043D\u0430\u0434\u043B\u0435\u0436\u0430\u0442 \u043F\u0440\u0430\u0432\u043E\u043E\u0431\u043B\u0430\u0434\u0430\u0442\u0435\u043B\u044F\u043C. \u041F\u043E\u043A\u0430\u0437 \u043D\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0438\u044F \u0438\u043B\u0438 \u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0430\u0432 \u043D\u0430 \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u0435. \u0412\u043E\u043F\u0440\u043E\u0441\u044B \u043E \u043F\u0440\u0430\u0432\u0430\u0445 \u0438\u043B\u0438 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0438:",
  "English": "\u0410\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439",
  "Global headlines": "\u041C\u0438\u0440\u043E\u0432\u044B\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438",
  "Build": "\u0421\u0431\u043E\u0440\u043A\u0430",
  "Global publisher headlines and Stringer reporting in their original languages.": "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u043C\u0438\u0440\u043E\u0432\u044B\u0445 \u0438\u0437\u0434\u0430\u0442\u0435\u043B\u0435\u0439 \u0438 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B Stringer \u043D\u0430 \u044F\u0437\u044B\u043A\u0430\u0445 \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u0430.",
  "Stringer on X": "Stringer \u0432 X",
  "Show more headlines": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0431\u043E\u043B\u044C\u0448\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u043E\u0432",
  "Show fewer courageous stories": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043C\u0435\u043D\u044C\u0448\u0435 \u0441\u043C\u0435\u043B\u044B\u0445 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0435\u0439",
  "Show more courageous stories": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0431\u043E\u043B\u044C\u0448\u0435 \u0441\u043C\u0435\u043B\u044B\u0445 \u0440\u0435\u043F\u043E\u0440\u0442\u0430\u0436\u0435\u0439",
  "View source for this build": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u043A\u043E\u0434 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0438",
  "Loading \xB7 {seconds} s elapsed": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \xB7 \u043F\u0440\u043E\u0448\u043B\u043E {seconds} \u0441",
  "{outcome} in {seconds} s": "{outcome} \u0437\u0430 {seconds} \u0441",
  "{stage} Total elapsed: {seconds} s.": "{stage} \u041E\u0431\u0449\u0435\u0435 \u0432\u0440\u0435\u043C\u044F: {seconds} \u0441.",
  "Latest feed load: {timing}.": "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043B\u0435\u043D\u0442\u044B: {timing}.",
  "Story retrieval from news relays:": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432 \u0441 \u043D\u043E\u0432\u043E\u0441\u0442\u043D\u044B\u0445 \u0440\u0435\u0442\u0440\u0430\u043D\u0441\u043B\u044F\u0442\u043E\u0440\u043E\u0432:",
  "no published stories": "\u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432 \u043D\u0435\u0442",
  "loaded in {seconds} s": "\u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E \u0437\u0430 {seconds} \u0441",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \xB7 \u043F\u0440\u043E\u0448\u043B\u043E {seconds} \u0441 \xB7 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432: {received}/{total}",
  "{received}/{total} stories received after {seconds} s": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432: {received}/{total} \u0437\u0430 {seconds} \u0441",
  "Feed status \xB7 {timing}": "\u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043B\u0435\u043D\u0442\u044B \xB7 {timing}",
  "Loaded": "\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E",
  "Failed": "\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438",
  "Partial": "\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E \u0447\u0430\u0441\u0442\u0438\u0447\u043D\u043E",
  "Checking for updates\u2026": "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F\u2026",
  "Connecting to news relays\u2026": "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0435\u043C\u0441\u044F \u043A \u043D\u043E\u0432\u043E\u0441\u0442\u043D\u044B\u043C \u0440\u0435\u0442\u0440\u0430\u043D\u0441\u043B\u044F\u0442\u043E\u0440\u0430\u043C\u2026",
  "Verified collection. Loading published stories\u2026": "\u041F\u043E\u0434\u0431\u043E\u0440\u043A\u0430 \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u0430. \u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E \u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0437\u0430\u043C\u0435\u0442\u043E\u043A: {received}. \u041F\u043E\u0432\u0442\u043E\u0440\u044F\u0435\u043C \u0437\u0430\u043F\u0440\u043E\u0441 \u0434\u043B\u044F {missing} \u043D\u0435\u0434\u043E\u0441\u0442\u0430\u044E\u0449\u0438\u0445 \u0437\u0430\u043C\u0435\u0442\u043E\u043A\u2026"
};
var ru_default = russian;

// locales/nl.ts
var dutch = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "De Stringer Foundation erkent en steunt moedige journalisten.",
  "A reporter is killed every three days.": "Elke drie dagen wordt er een journalist gedood.",
  "Get involved and support them.": "Doe mee en steun hen.",
  "Your support matters": "Uw steun telt",
  "Join our mailing list": "Schrijf u in voor onze mailinglijst",
  "Sign up": "Inschrijven",
  "Meet us": "Ontmoet ons",
  "Upcoming appearances": "Komende optredens",
  "Media": "In de media",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Interview met Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 De dodelijkste oorlogen ter wereld blijven onderbelicht",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 Het verhaal ontgaat ons",
  "GitHub repository": "GitHub-opslagplaats",
  "Close": "Sluiten",
  "Credits": "Bronvermelding",
  "Illustrative image": "Illustratieve afbeelding",
  "Full attribution": "Volledige naamsvermelding",
  "No image credits to show yet.": "Er zijn nog geen beeldvermeldingen beschikbaar.",
  "Story sources": "Nieuwsbronnen",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "De Engelse koppen komen uit RSS-feeds van uitgevers en worden via Nostr verspreid. De meeste andere edities gebruiken Atomstr-spiegels van derden. De Swahili-editie gebruikt RSS- en Atom-feeds van uitgevers.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "De moedige reportages zijn geselecteerd door Stringer. Elke kop verwijst naar het oorspronkelijke verhaal.",
  "Preview \xB7 {date}": "Voorbeeld \xB7 {date}",
  "Headlines from publishers in this language.": "Koppen van Nederlandstalige nieuwsmedia.",
  "Close menu": "Menu sluiten",
  "Open menu": "Menu openen",
  "Sources": "Bronnen",
  "Choose news sources": "Kies nieuwsbronnen",
  "Enable all": "Alles inschakelen",
  "Your choices are saved in this browser.": "Je keuzes worden in deze browser opgeslagen.",
  "{enabled} of {total} enabled": "{enabled} van {total} ingeschakeld",
  "Search sources": "Bronnen zoeken",
  "No sources selected.": "Geen bronnen geselecteerd.",
  "No matching sources.": "Geen overeenkomende bronnen.",
  "May require subscription": "Mogelijk is een abonnement vereist",
  "{count} articles": "{count} artikelen",
  "View {count} articles": "Bekijk {count} artikelen",
  "Show fewer headlines": "Minder koppen weergeven",
  "More headlines ({count})": "Meer koppen ({count})",
  "Show more headlines": "Meer koppen weergeven",
  "Show more courageous stories": "Meer moedige reportages weergeven",
  "Show fewer courageous stories": "Minder moedige reportages weergeven",
  "View source for this build": "Broncode van deze versie bekijken",
  "Global headlines are currently unavailable.": "Wereldnieuws is momenteel niet beschikbaar.",
  "No headlines available in this collection.": "Er zijn geen koppen beschikbaar in deze selectie.",
  "Loading headlines\u2026": "Koppen laden\u2026",
  "Loading news\u2026": "Nieuws laden\u2026",
  "Loading courageous stories\u2026": "Moedige reportages laden\u2026",
  "Loading the latest published collection\u2026": "De nieuwste gepubliceerde selectie laden\u2026",
  "Headlines unavailable.": "Koppen niet beschikbaar.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "De moedige reportages zijn niet beschikbaar. Je kunt hieronder nog wel de selectie van Stringer bekijken.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "De moedige reportages zijn momenteel niet beschikbaar. Bekijk hieronder de selectie van Stringer.",
  "Could not check for updates. Keeping the previously loaded collection.": "Updates konden niet worden gecontroleerd. De eerder geladen selectie blijft beschikbaar.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "De nieuwsoverzicht is niet beschikbaar. We proberen het automatisch opnieuw.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Deze editie is voor het laatst gecontroleerd op {time}. Updates zijn niet beschikbaar; er wordt automatisch opnieuw geprobeerd.",
  "Local time ({zone})": "Lokale tijd ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Publicatiedatum; de bron geeft geen bevestigde tijd en tijdzone op",
  "Publication date unavailable": "Publicatiedatum niet beschikbaar",
  "Date unavailable": "Datum niet beschikbaar",
  "{source}: refresh unavailable.{retained}": "{source}: vernieuwen niet mogelijk.{retained}",
  " Showing previously collected stories.": " Eerder verzamelde artikelen worden weergegeven.",
  " No stories available.": " Geen artikelen beschikbaar.",
  "{count} unavailable": "{count} niet beschikbaar",
  "{count} queued": "{count} in de wachtrij",
  "Read {title} at the original source": "Lees {title} bij de oorspronkelijke bron",
  "Atomstr mirror timestamp ({zone})": "Tijdstip van de Atomstr-spiegel ({zone})",
  "via {network} / Atomstr": "via {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Atomstr-spiegels; dit zijn geen offici\xEBle Nostr-accounts van uitgevers.",
  "Image credits": "Beeldcredits",
  "Image unavailable": "Afbeelding niet beschikbaar",
  "Automatically suggested image": "Automatisch voorgestelde afbeelding",
  "Headline images": "Afbeeldingen bij koppen",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "Voor hergebruik van foto\u2019s van uitgevers is toestemming nodig. We zoeken naar herbruikbare illustraties.",
  "The image could not be loaded.": "De afbeelding kon niet worden geladen.",
  "The image is waiting to load.": "De afbeelding wacht om te worden geladen.",
  "Image lookup is unavailable for this headline.": "Zoeken naar afbeeldingen is voor deze kop niet beschikbaar.",
  "Available image suggestions were skipped.": "De beschikbare afbeeldingssuggesties zijn overgeslagen.",
  "Image search failed. {details}": "De zoekopdracht naar afbeeldingen is mislukt. {details}",
  "Image search is pending.": "De zoekopdracht naar afbeeldingen is nog niet afgerond.",
  "No reusable image found for this headline.": "Geen herbruikbare afbeelding gevonden voor deze kop.",
  "Feed status": "Feedstatus",
  "Unavailable sources ({count})": "Niet-beschikbare bronnen ({count})",
  "Language": "Taal",
  "Skip to news": "Ga naar het nieuws",
  "The Stringer Foundation home": "Startpagina van The Stringer Foundation",
  "About": "Over ons",
  "Contact": "Contact",
  "Get involved": "Doe mee",
  "Main navigation": "Hoofdnavigatie",
  "Donate": "Doneren",
  "Donate now": "Doneer nu",
  "Home": "Startpagina",
  "Mission": "Missie",
  "Who we are": "Wie we zijn",
  "Awards": "Prijzen",
  "Contact us": "Contact",
  "World news": "Wereldnieuws",
  "Stringer social media": "Sociale media van Stringer",
  "Stringer on Nostr via Primal": "Stringer op Nostr via Primal",
  "Stringer on Instagram": "Stringer op Instagram",
  "Stringer on Facebook": "Stringer op Facebook",
  "Stringer on LinkedIn": "Stringer op LinkedIn",
  "Stringer on YouTube": "Stringer op YouTube",
  "Stringer World News": "Wereldnieuws van Stringer",
  "Around the world": "Over de hele wereld",
  "Global Newswire": "Nieuws in het Nederlands",
  "Courageous Stories": "Moedige reportages",
  "Headlines from global publishers.": "Koppen van Nederlandstalige nieuwsmedia.",
  "Beyond the headlines": "Meer dan alleen de koppen",
  "Stringer's Courageous Stories": "De moedige reportages van Stringer",
  "Reporting selected by The Stringer Foundation.": "Reportages geselecteerd door The Stringer Foundation.",
  "Explore the Stringer collection": "Bekijk de selectie van Stringer",
  "Enable JavaScript to load the news collection, or": "Schakel JavaScript in om de nieuwsoverzicht te laden, of",
  "read Courageous Stories on Stringer\u2019s website": "lees de moedige reportages op de website van Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "The Stringer Foundation is een non-profitorganisatie met de Amerikaanse 501(c)3-status die leiding geeft aan een wereldwijde gemeenschap van moedige journalisten. Haar impactmodel Journalism SOS biedt verslaggevers de stabiliteit, het bereik en de veiligheid die zij nodig hebben. De Stringer Awards willen uitgroeien tot de belangrijkste wereldwijde prijs voor journalisten. EIN: 33-4278131",
  "Support courageous journalism": "Steun moedige journalistiek",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Help moedige journalistiek uit te breiden en de volgende generatie dappere verslaggevers op te leiden.",
  "Footer navigation": "Voettekstnavigatie",
  "Explore Stringer": "Ontdek Stringer",
  "Our mission": "Onze missie",
  "Stringer Awards": "Stringer-prijzen",
  "Courageous stories": "Moedige reportages",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "Artikelen zijn eigendom van de oorspronkelijke uitgevers. Volg elke kop om de oorspronkelijke reportage te lezen of te bekijken.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "Voorbeeldafbeeldingen, waaronder kaarten van sociale media, zijn eigendom van de rechthebbenden. Weergave betekent geen aanbeveling of hergebruikrecht. Rechten of verwijdering:",
  "English": "Nederlands",
  "Global headlines": "Wereldnieuws",
  "Build": "Versie",
  "Global publisher headlines and Stringer reporting in their original languages.": "Koppen van internationale uitgevers en reportages van Stringer in de oorspronkelijke talen.",
  "Stringer on X": "Stringer op X",
  "Loading \xB7 {seconds} s elapsed": "Laden \xB7 {seconds} s verstreken",
  "{outcome} in {seconds} s": "{outcome} in {seconds} s",
  "{stage} Total elapsed: {seconds} s.": "{stage} Totale verstreken tijd: {seconds} s.",
  "Latest feed load: {timing}.": "Laatste feed geladen: {timing}.",
  "Story retrieval from news relays:": "Artikelen ophalen uit nieuwsrelays:",
  "no published stories": "geen gepubliceerde artikelen",
  "loaded in {seconds} s": "geladen in {seconds} s",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "laden \xB7 {seconds} s verstreken \xB7 {received}/{total} artikelen",
  "{received}/{total} stories received after {seconds} s": "{received}/{total} artikelen ontvangen na {seconds} s",
  "Feed status \xB7 {timing}": "Feedstatus \xB7 {timing}",
  "Loaded": "Geladen",
  "Failed": "Mislukt",
  "Partial": "Gedeeltelijk",
  "Checking for updates\u2026": "Controleren op updates\u2026",
  "Connecting to news relays\u2026": "Verbinden met nieuwsrelays\u2026",
  "Verified collection. Loading published stories\u2026": "Selectie gecontroleerd. Gepubliceerde artikelen laden\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "{received} gepubliceerde berichten ontvangen. Opnieuw proberen de {missing} ontbrekende berichten op te halen\u2026"
};
var nl_default = dutch;

// locales/de.ts
var german = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "Die Stringer Foundation w\xFCrdigt und unterst\xFCtzt mutige Journalistinnen und Journalisten.",
  "A reporter is killed every three days.": "Alle drei Tage wird ein Journalist oder eine Journalistin get\xF6tet.",
  "Get involved and support them.": "Engagieren Sie sich und unterst\xFCtzen Sie sie.",
  "Your support matters": "Ihre Unterst\xFCtzung z\xE4hlt",
  "Join our mailing list": "Abonnieren Sie unseren Newsletter",
  "Sign up": "Anmelden",
  "Meet us": "Treffen Sie uns",
  "Upcoming appearances": "Kommende Auftritte",
  "Media": "Medien",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Interview mit Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 Die t\xF6dlichsten Kriege der Welt bleiben unbeachtet",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 Uns entgeht die Geschichte",
  "GitHub repository": "GitHub-Repository",
  "Close": "Schlie\xDFen",
  "Credits": "Quellennachweise",
  "Illustrative image": "Symbolbild",
  "Full attribution": "Vollst\xE4ndiger Bildnachweis",
  "No image credits to show yet.": "Noch keine Bildnachweise verf\xFCgbar.",
  "Story sources": "Nachrichtenquellen",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "Die englischen Schlagzeilen stammen aus RSS-Feeds der Medien und werden \xFCber Nostr verbreitet. Die meisten anderen Ausgaben nutzen Atomstr-Spiegel von Drittanbietern. Die Kiswahili-Ausgabe nutzt RSS- und Atom-Feeds der Medien.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "Die mutigen Reportagen stammen aus der Auswahl von Stringer. Jede \xDCberschrift f\xFChrt zum Originalbeitrag.",
  "Preview \xB7 {date}": "Vorschau \xB7 {date}",
  "Headlines from publishers in this language.": "Schlagzeilen deutschsprachiger Medien.",
  "Close menu": "Men\xFC schlie\xDFen",
  "Open menu": "Men\xFC \xF6ffnen",
  "Sources": "Quellen",
  "Choose news sources": "Nachrichtenquellen ausw\xE4hlen",
  "Enable all": "Alle aktivieren",
  "Your choices are saved in this browser.": "Ihre Auswahl wird in diesem Browser gespeichert.",
  "{enabled} of {total} enabled": "{enabled} von {total} aktiviert",
  "Search sources": "Quellen suchen",
  "No sources selected.": "Keine Quellen ausgew\xE4hlt.",
  "No matching sources.": "Keine passenden Quellen gefunden.",
  "May require subscription": "M\xF6glicherweise ist ein Abonnement erforderlich",
  "{count} articles": "{count} Artikel",
  "View {count} articles": "{count} Artikel ansehen",
  "Show fewer headlines": "Weniger Schlagzeilen anzeigen",
  "More headlines ({count})": "Weitere Schlagzeilen ({count})",
  "Global headlines are currently unavailable.": "Internationale Schlagzeilen sind derzeit nicht verf\xFCgbar.",
  "No headlines available in this collection.": "In dieser Sammlung sind keine Schlagzeilen verf\xFCgbar.",
  "Loading headlines\u2026": "Schlagzeilen werden geladen\u2026",
  "Loading news\u2026": "Nachrichten werden geladen\u2026",
  "Loading courageous stories\u2026": "Mutige Reportagen werden geladen\u2026",
  "Loading the latest published collection\u2026": "Die neueste ver\xF6ffentlichte Sammlung wird geladen\u2026",
  "Headlines unavailable.": "Schlagzeilen nicht verf\xFCgbar.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "Mutige Reportagen sind nicht verf\xFCgbar. Sie k\xF6nnen die Stringer-Sammlung weiter unten trotzdem aufrufen.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "Mutige Reportagen sind derzeit nicht verf\xFCgbar. Rufen Sie die Stringer-Sammlung weiter unten auf.",
  "Could not check for updates. Keeping the previously loaded collection.": "Die Aktualisierungen konnten nicht abgerufen werden. Die zuvor geladene Sammlung bleibt verf\xFCgbar.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "Die Nachrichtensammlung ist nicht verf\xFCgbar. Wir versuchen es automatisch erneut.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Diese Ausgabe wurde zuletzt am {time} \xFCberpr\xFCft. Updates sind nicht verf\xFCgbar; es wird automatisch erneut versucht.",
  "Local time ({zone})": "Ortszeit ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Ver\xF6ffentlichungsdatum; die Quelle gibt keine best\xE4tigte Uhrzeit und Zeitzone an",
  "Publication date unavailable": "Ver\xF6ffentlichungsdatum nicht verf\xFCgbar",
  "Date unavailable": "Datum nicht verf\xFCgbar",
  "{source}: refresh unavailable.{retained}": "{source}: Aktualisierung nicht verf\xFCgbar.{retained}",
  " Showing previously collected stories.": " Zuvor gesammelte Beitr\xE4ge werden angezeigt.",
  " No stories available.": " Keine Beitr\xE4ge verf\xFCgbar.",
  "{count} unavailable": "{count} nicht verf\xFCgbar",
  "{count} queued": "{count} in der Warteschlange",
  "Read {title} at the original source": "\u201E{title}\u201C bei der Originalquelle lesen",
  "Atomstr mirror timestamp ({zone})": "Zeitangabe des Atomstr-Spiegels ({zone})",
  "via {network} / Atomstr": "\xFCber {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Atomstr-Spiegel; dies sind keine offiziellen Nostr-Konten der Verlage.",
  "Image credits": "Bildnachweis",
  "Image unavailable": "Bild nicht verf\xFCgbar",
  "Automatically suggested image": "Automatisch vorgeschlagenes Bild",
  "Headline images": "Bilder zu Schlagzeilen",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "Die Wiederverwendung von Verlagsfotos erfordert eine Genehmigung. Wir suchen nach wiederverwendbaren Illustrationen.",
  "The image could not be loaded.": "Das Bild konnte nicht geladen werden.",
  "The image is waiting to load.": "Das Bild wartet auf den Ladevorgang.",
  "Image lookup is unavailable for this headline.": "F\xFCr diese Schlagzeile ist keine Bildsuche verf\xFCgbar.",
  "Available image suggestions were skipped.": "Die verf\xFCgbaren Bildvorschl\xE4ge wurden \xFCbersprungen.",
  "Image search failed. {details}": "Die Bildsuche ist fehlgeschlagen. {details}",
  "Image search is pending.": "Die Bildsuche steht noch aus.",
  "No reusable image found for this headline.": "F\xFCr diese Schlagzeile wurde kein wiederverwendbares Bild gefunden.",
  "Feed status": "Feed-Status",
  "Unavailable sources ({count})": "Nicht verf\xFCgbare Quellen ({count})",
  "Language": "Sprache",
  "Skip to news": "Zum Nachrichtenbereich springen",
  "The Stringer Foundation home": "Startseite der The Stringer Foundation",
  "About": "\xDCber uns",
  "Contact": "Kontakt",
  "Get involved": "Mitmachen",
  "Main navigation": "Hauptnavigation",
  "Donate": "Spenden",
  "Donate now": "Jetzt spenden",
  "Home": "Startseite",
  "Mission": "Mission",
  "Who we are": "\xDCber uns",
  "Awards": "Auszeichnungen",
  "Contact us": "Kontakt",
  "World news": "Weltnachrichten",
  "Stringer social media": "Stringer in sozialen Medien",
  "Stringer on Nostr via Primal": "Stringer auf Nostr \xFCber Primal",
  "Stringer on Instagram": "Stringer auf Instagram",
  "Stringer on Facebook": "Stringer auf Facebook",
  "Stringer on LinkedIn": "Stringer auf LinkedIn",
  "Stringer on YouTube": "Stringer auf YouTube",
  "Stringer World News": "Stringer-Weltnachrichten",
  "Around the world": "Aus aller Welt",
  "Global Newswire": "Nachrichten auf Deutsch",
  "Courageous Stories": "Mutige Reportagen",
  "Headlines from global publishers.": "Schlagzeilen deutschsprachiger Medien.",
  "Beyond the headlines": "Mehr als Schlagzeilen",
  "Stringer's Courageous Stories": "Mutige Reportagen von Stringer",
  "Reporting selected by The Stringer Foundation.": "Von The Stringer Foundation ausgew\xE4hlte Berichte.",
  "Explore the Stringer collection": "Die Stringer-Sammlung entdecken",
  "Enable JavaScript to load the news collection, or": "Aktivieren Sie JavaScript, um die Nachrichtensammlung zu laden, oder",
  "read Courageous Stories on Stringer\u2019s website": "lesen Sie die mutigen Reportagen auf der Website von Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "Die Stringer Foundation ist eine gemeinn\xFCtzige Organisation mit dem US-Steuerstatus 501(c)3, die eine weltweite Gemeinschaft mutiger Journalistinnen und Journalisten anf\xFChrt. Ihr Wirkungsmodell Journalism SOS bietet Reporterinnen und Reportern die entscheidende Stabilit\xE4t, Reichweite und Sicherheit. Die Stringer Awards wollen der bedeutendste weltweite Preis f\xFCr Journalistinnen und Journalisten werden. EIN: 33-4278131",
  "Support courageous journalism": "Mutigen Journalismus unterst\xFCtzen",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Helfen Sie, mutigen Journalismus auszubauen und die n\xE4chste Generation couragierter Reporterinnen und Reporter zu f\xF6rdern.",
  "Footer navigation": "Navigation im Fu\xDFbereich",
  "Explore Stringer": "Stringer entdecken",
  "Our mission": "Unsere Mission",
  "Stringer Awards": "Stringer-Auszeichnungen",
  "Courageous stories": "Mutige Reportagen",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "Die Beitr\xE4ge geh\xF6ren den jeweiligen Originalverlagen. Folgen Sie den Schlagzeilen, um die Originalberichte zu lesen oder anzusehen.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "Vorschaubilder, einschlie\xDFlich Social-Media-Karten, geh\xF6ren den jeweiligen Rechteinhabern. Die Anzeige bedeutet weder eine Empfehlung noch eine Erlaubnis zur Wiederverwendung. Fragen zu Rechten oder Entfernung:",
  "English": "Englisch",
  "Global headlines": "Internationale Schlagzeilen",
  "Build": "Build",
  "Global publisher headlines and Stringer reporting in their original languages.": "Schlagzeilen internationaler Verlage und Berichte von Stringer in ihren Originalsprachen.",
  "Stringer on X": "Stringer auf X",
  "Show more headlines": "Weitere Schlagzeilen anzeigen",
  "Show fewer courageous stories": "Weniger mutige Reportagen anzeigen",
  "Show more courageous stories": "Weitere mutige Reportagen anzeigen",
  "View source for this build": "Quellcode dieses Builds anzeigen",
  "Loading \xB7 {seconds} s elapsed": "Wird geladen \xB7 {seconds} s vergangen",
  "{outcome} in {seconds} s": "{outcome} in {seconds} s",
  "{stage} Total elapsed: {seconds} s.": "{stage} Gesamtdauer: {seconds} s.",
  "Latest feed load: {timing}.": "Letzter Feed-Ladevorgang: {timing}.",
  "Story retrieval from news relays:": "Abruf von Beitr\xE4gen \xFCber Nachrichten-Relays:",
  "no published stories": "keine ver\xF6ffentlichten Beitr\xE4ge",
  "loaded in {seconds} s": "in {seconds} s geladen",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "wird geladen \xB7 {seconds} s vergangen \xB7 {received}/{total} Beitr\xE4ge",
  "{received}/{total} stories received after {seconds} s": "{received}/{total} Beitr\xE4ge nach {seconds} s empfangen",
  "Feed status \xB7 {timing}": "Feed-Status \xB7 {timing}",
  "Loaded": "Geladen",
  "Failed": "Fehlgeschlagen",
  "Partial": "Teilweise geladen",
  "Checking for updates\u2026": "Aktualisierungen werden gepr\xFCft\u2026",
  "Connecting to news relays\u2026": "Verbindung zu Nachrichten-Relays wird hergestellt\u2026",
  "Verified collection. Loading published stories\u2026": "Sammlung gepr\xFCft. Ver\xF6ffentlichte Beitr\xE4ge werden geladen\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "{received} ver\xF6ffentlichte Notizen empfangen. {missing} fehlende Notizen werden erneut abgerufen\u2026"
};
var de_default = german;

// locales/sw.ts
var swahili = {
  "The Stringer Foundation recognizes and supports courageous journalists.": "Wakfu wa Stringer unatambua na kusaidia wanahabari jasiri.",
  "A reporter is killed every three days.": "Mwandishi wa habari huuawa kila baada ya siku tatu.",
  "Get involved and support them.": "Shiriki na uwaunge mkono.",
  "Sign up": "Jisajili",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Mahojiano na Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 Vita vinavyoua watu wengi zaidi duniani haviripotiwi",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 Tunakosa habari muhimu",
  "Close": "Funga",
  "Credits": "Vyanzo na watunzi",
  "Illustrative image": "Picha ya kielelezo",
  "Full attribution": "Taarifa kamili za mwenye kazi",
  "No image credits to show yet.": "Bado hakuna taarifa za watunzi wa picha.",
  "Story sources": "Vyanzo vya habari",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "Vichwa vya habari vya Kiingereza hutoka katika milisho ya RSS ya wachapishaji na husambazwa kupitia Nostr. Matoleo mengine mengi hutumia nakala za Atomstr za wahusika wengine. Toleo la Kiswahili hutumia milisho ya RSS na Atom ya wachapishaji.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "Ripoti jasiri zinatoka katika mkusanyo uliochaguliwa na Stringer. Kila kichwa kina kiungo cha ripoti asili.",
  "Preview \xB7 {date}": "Onyesho la kukagua \xB7 {date}",
  "Headlines from publishers in this language.": "Vichwa vya habari kutoka kwa vyombo vya habari vya Kiswahili.",
  "Close menu": "Funga menyu",
  "Open menu": "Fungua menyu",
  "Sources": "Vyanzo",
  "Choose news sources": "Chagua vyanzo vya habari",
  "Enable all": "Washa vyote",
  "Your choices are saved in this browser.": "Chaguo zako zinahifadhiwa katika kivinjari hiki.",
  "{enabled} of {total} enabled": "Vyanzo vilivyowashwa: {enabled} kati ya {total}",
  "Search sources": "Tafuta vyanzo",
  "No sources selected.": "Hakuna chanzo kilichochaguliwa.",
  "No matching sources.": "Hakuna chanzo kinacholingana na utafutaji wako.",
  "May require subscription": "Huenda ukahitaji kujisajili",
  "{count} articles": "Makala {count}",
  "View {count} articles": "Tazama makala {count}",
  "Show fewer headlines": "Onyesha vichwa vichache vya habari",
  "More headlines ({count})": "Vichwa zaidi vya habari ({count})",
  "Show more headlines": "Onyesha vichwa zaidi vya habari",
  "Show more courageous stories": "Onyesha ripoti zaidi za ujasiri",
  "Show fewer courageous stories": "Onyesha ripoti chache za ujasiri",
  "View source for this build": "Tazama msimbo wa toleo hili",
  "Global headlines are currently unavailable.": "Vichwa vya habari vya kimataifa havipatikani kwa sasa.",
  "No headlines available in this collection.": "Hakuna vichwa vya habari katika mkusanyo huu.",
  "Loading headlines\u2026": "Inapakia vichwa vya habari\u2026",
  "Loading news\u2026": "Inapakia habari\u2026",
  "Loading courageous stories\u2026": "Inapakia ripoti za ujasiri\u2026",
  "Loading the latest published collection\u2026": "Inapakia mkusanyo uliochapishwa karibuni zaidi\u2026",
  "Headlines unavailable.": "Vichwa vya habari havipatikani.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "Ripoti za ujasiri hazipatikani. Bado unaweza kutazama mkusanyo wa Stringer hapa chini.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "Ripoti za ujasiri hazipatikani kwa sasa. Tazama mkusanyo wa Stringer hapa chini.",
  "Could not check for updates. Keeping the previously loaded collection.": "Imeshindwa kukagua masasisho. Mkusanyo uliopakiwa awali unaendelea kuonyeshwa.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "Mkusanyo wa habari haupatikani. Mfumo utajaribu tena kiotomatiki.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Toleo hili lilithibitishwa mara ya mwisho {time}. Masasisho hayapatikani; tutajaribu tena kiotomatiki.",
  "Local time ({zone})": "Saa za eneo lako ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Tarehe ya kuchapishwa. Chanzo hakijathibitisha saa wala ukanda wa saa.",
  "Publication date unavailable": "Tarehe ya kuchapishwa haipatikani",
  "Date unavailable": "Tarehe haipatikani",
  "{source}: refresh unavailable.{retained}": "{source}: imeshindwa kusasisha.{retained}",
  " Showing previously collected stories.": " Inaonyesha habari zilizokusanywa awali.",
  " No stories available.": " Hakuna habari zinazopatikana.",
  "{count} unavailable": "{count} hazipatikani",
  "{count} queued": "{count} zinasubiri",
  "Read {title} at the original source": "Soma {title} katika chanzo cha awali",
  "Atomstr mirror timestamp ({zone})": "Muhuri wa muda wa nakala ya Atomstr ({zone})",
  "via {network} / Atomstr": "kupitia {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Nakala za Atomstr kutoka nje ya akaunti rasmi za wachapishaji kwenye Nostr.",
  "Image credits": "Sifa za picha",
  "Image unavailable": "Picha haipatikani",
  "Automatically suggested image": "Picha iliyopendekezwa kiotomatiki",
  "Headline images": "Picha za vichwa vya habari",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "Picha za wachapishaji zinahitaji ruhusa ili zitumike tena. Tunatafuta vielelezo vinavyoweza kutumiwa tena.",
  "The image could not be loaded.": "Picha haikuweza kupakiwa.",
  "The image is waiting to load.": "Picha inasubiri kupakiwa.",
  "Image lookup is unavailable for this headline.": "Utafutaji wa picha haupatikani kwa kichwa hiki.",
  "Available image suggestions were skipped.": "Mapendekezo ya picha yaliyopatikana yamerukwa.",
  "Image search failed. {details}": "Utafutaji wa picha umeshindwa. {details}",
  "Image search is pending.": "Utafutaji wa picha bado haujakamilika.",
  "No reusable image found for this headline.": "Hakuna picha inayoweza kutumiwa tena iliyopatikana kwa kichwa hiki.",
  "Feed status": "Hali ya vyanzo",
  "Unavailable sources ({count})": "Vyanzo visivyopatikana ({count})",
  "Language": "Lugha",
  "Skip to news": "Nenda moja kwa moja kwenye habari",
  "The Stringer Foundation home": "Ukurasa wa mwanzo wa The Stringer Foundation",
  "About": "Kutuhusu",
  "Contact": "Mawasiliano",
  "Get involved": "Shiriki",
  "Main navigation": "Menyu kuu",
  "Donate": "Toa mchango",
  "Donate now": "Toa mchango sasa",
  "Home": "Mwanzo",
  "Mission": "Dhamira",
  "Who we are": "Sisi ni nani",
  "Awards": "Tuzo",
  "Contact us": "Wasiliana nasi",
  "World news": "Habari za dunia",
  "Stringer social media": "Mitandao ya kijamii ya Stringer",
  "Stringer on Nostr via Primal": "Stringer kwenye Nostr kupitia Primal",
  "Stringer on Instagram": "Stringer kwenye Instagram",
  "Stringer on Facebook": "Stringer kwenye Facebook",
  "Stringer on LinkedIn": "Stringer kwenye LinkedIn",
  "Stringer on YouTube": "Stringer kwenye YouTube",
  "Stringer World News": "Habari za dunia za Stringer",
  "Around the world": "Duniani kote",
  "Global Newswire": "Habari kwa Kiswahili",
  "Courageous Stories": "Ripoti za ujasiri",
  "Headlines from global publishers.": "Vichwa vya habari kutoka kwa vyombo vya habari vya Kiswahili.",
  "Beyond the headlines": "Zaidi ya vichwa vya habari",
  "Stringer's Courageous Stories": "Ripoti za ujasiri za Stringer",
  "Reporting selected by The Stringer Foundation.": "Ripoti zilizochaguliwa na The Stringer Foundation.",
  "Explore the Stringer collection": "Tazama mkusanyo wa Stringer",
  "Enable JavaScript to load the news collection, or": "Washa JavaScript ili kupakia mkusanyo wa habari, au",
  "read Courageous Stories on Stringer\u2019s website": "soma ripoti za ujasiri kwenye tovuti ya Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "The Stringer Foundation ni shirika lisilo la faida lenye hadhi ya 501(c)3 linaloongoza jumuiya ya kimataifa ya wanahabari jasiri. Kupitia mfumo wake wa kuleta matokeo wa Journalism SOS, shirika hili huwapa wanahabari uthabiti, fursa ya kuwafikia watu, na usalama muhimu kwa kazi yao. Tuzo za Stringer zinalenga kuwa tuzo kuu duniani kwa wanahabari. EIN: 33-4278131",
  "Support courageous journalism": "Unga mkono uandishi wa habari wa ujasiri",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Saidia kukuza uandishi wa habari wa ujasiri na kuandaa kizazi kijacho cha wanahabari jasiri.",
  "Footer navigation": "Menyu ya chini ya ukurasa",
  "Explore Stringer": "Ifahamu Stringer",
  "Our mission": "Dhamira yetu",
  "Stringer Awards": "Tuzo za Stringer",
  "Courageous stories": "Ripoti za ujasiri",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "Habari ni mali ya wachapishaji wake wa awali. Fuata kiungo cha kila kichwa cha habari ili kusoma au kutazama ripoti ya awali.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "Picha za hakikisho, zikiwemo kadi za mitandao ya kijamii, ni mali ya wenye haki. Kuzionyesha hakumaanishi kuwa zimeidhinishwa au kwamba zinaruhusiwa kutumiwa tena. Kuhusu haki au kuondoa picha:",
  "English": "Kiswahili",
  "Global headlines": "Vichwa vya habari vya kimataifa",
  "Build": "Toleo",
  "Global publisher headlines and Stringer reporting in their original languages.": "Vichwa vya habari vya kimataifa na ripoti za Stringer katika lugha zake za awali.",
  "Stringer on X": "Stringer kwenye X",
  "Loading \xB7 {seconds} s elapsed": "Inapakia \xB7 sekunde {seconds} zimepita",
  "{outcome} in {seconds} s": "{outcome} baada ya sekunde {seconds}",
  "{stage} Total elapsed: {seconds} s.": "{stage} Jumla ya muda uliopita ni sekunde {seconds}.",
  "Latest feed load: {timing}.": "Upakiaji wa mwisho wa vyanzo: {timing}.",
  "Story retrieval from news relays:": "Upataji wa habari kutoka kwenye seva za Nostr:",
  "no published stories": "hakuna habari zilizochapishwa",
  "loaded in {seconds} s": "zimepakiwa baada ya sekunde {seconds}",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "inapakia \xB7 sekunde {seconds} zimepita \xB7 habari {received}/{total}",
  "{received}/{total} stories received after {seconds} s": "Habari {received}/{total} zimepokelewa baada ya sekunde {seconds}",
  "Feed status \xB7 {timing}": "Hali ya vyanzo \xB7 {timing}",
  "Loaded": "Imepakiwa",
  "Failed": "Imeshindikana",
  "Partial": "Sehemu imepakiwa",
  "Checking for updates\u2026": "Inakagua masasisho\u2026",
  "Connecting to news relays\u2026": "Inaunganisha kwenye seva za habari za Nostr\u2026",
  "Verified collection. Loading published stories\u2026": "Mkusanyo umethibitishwa. Inapakia habari zilizochapishwa\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "Machapisho {received} yamepokelewa. Inajaribu tena kupata machapisho {missing} yaliyokosekana\u2026",
  "Your support matters": "Msaada wako ni muhimu",
  "The Stringer Foundation supports courageous journalism and nurtures the next generation of reporters.": "The Stringer Foundation huunga mkono uandishi wa habari wa ujasiri na huandaa kizazi kijacho cha wanahabari.",
  "Join our mailing list": "Jiunge na orodha yetu ya barua pepe",
  "Meet us": "Kutana nasi",
  "Upcoming appearances": "Matukio yajayo",
  "Media": "Vyombo vya habari",
  "{source}: fetched for this build at {time}.": "{source}: habari za toleo hili zilikusanywa {time}.",
  "GitHub repository": "Hazina ya msimbo kwenye GitHub"
};
var sw_default = swahili;

// reader-locales.ts
var portuguese = {
  "Close": "Fechar",
  "The Stringer Foundation recognizes and supports courageous journalists.": "A Funda\xE7\xE3o Stringer reconhece e apoia jornalistas corajosos.",
  "A reporter is killed every three days.": "A cada tr\xEAs dias, um jornalista \xE9 assassinado.",
  "Get involved and support them.": "Participe e apoie estes profissionais.",
  "Your support matters": "O seu apoio \xE9 importante",
  "Join our mailing list": "Assine a nossa lista de e-mails",
  "Sign up": "Inscrever-se",
  "Meet us": "Conhe\xE7a a nossa equipe",
  "Upcoming appearances": "Pr\xF3ximas participa\xE7\xF5es",
  "Media": "Na imprensa",
  "CNN \xB7 Interview with Christiane Amanpour": "CNN \xB7 Entrevista com Christiane Amanpour",
  "Democracy Now! \xB7 World\u2019s Deadliest Wars Go Unreported": "Democracy Now! \xB7 As guerras mais mort\xEDferas do mundo ficam sem cobertura",
  "The New York Times \xB7 We\u2019re Missing the Story": "The New York Times \xB7 A not\xEDcia est\xE1 nos escapando",
  "GitHub repository": "Reposit\xF3rio no GitHub",
  "Credits": "Cr\xE9ditos",
  "Illustrative image": "Imagem ilustrativa",
  "Full attribution": "Atribui\xE7\xE3o completa",
  "No image credits to show yet.": "Ainda n\xE3o h\xE1 cr\xE9ditos de imagens para mostrar.",
  "Story sources": "Fontes das not\xEDcias",
  "English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.": "As manchetes em ingl\xEAs v\xEAm dos feeds RSS dos ve\xEDculos e s\xE3o distribu\xEDdas pelo Nostr. A maioria das outras edi\xE7\xF5es usa espelhos Atomstr de terceiros. A edi\xE7\xE3o em sua\xEDli usa feeds RSS e Atom dos ve\xEDculos.",
  "Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story.": "As reportagens corajosas v\xEAm da sele\xE7\xE3o da Stringer. Cada manchete leva \xE0 reportagem original.",
  "Preview \xB7 {date}": "Pr\xE9-visualiza\xE7\xE3o \xB7 {date}",
  "Show more headlines": "Mostrar mais manchetes",
  "Show more courageous stories": "Mostrar mais reportagens corajosas",
  "Show fewer courageous stories": "Mostrar menos reportagens corajosas",
  "View source for this build": "Ver o c\xF3digo desta vers\xE3o",
  "Build": "Vers\xE3o",
  "Stringer on X": "Stringer no X",
  "Loading \xB7 {seconds} s elapsed": "Carregando \xB7 {seconds} s decorridos",
  "{outcome} in {seconds} s": "{outcome} em {seconds} s",
  "{stage} Total elapsed: {seconds} s.": "{stage} Tempo total: {seconds} s.",
  "Latest feed load: {timing}.": "\xDAltimo carregamento das fontes: {timing}.",
  "Story retrieval from news relays:": "Obten\xE7\xE3o de not\xEDcias dos relays:",
  "no published stories": "nenhuma not\xEDcia publicada",
  "loaded in {seconds} s": "carregado em {seconds} s",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "carregando \xB7 {seconds} s decorridos \xB7 {received}/{total} not\xEDcias",
  "{received}/{total} stories received after {seconds} s": "{received}/{total} not\xEDcias recebidas ap\xF3s {seconds} s",
  "Feed status \xB7 {timing}": "Estado das fontes \xB7 {timing}",
  "Loaded": "Carregado",
  "Failed": "Falhou",
  "Partial": "Parcial",
  "Checking for updates\u2026": "Verificando atualiza\xE7\xF5es\u2026",
  "Connecting to news relays\u2026": "Conectando aos relays de not\xEDcias\u2026",
  "Verified collection. Loading published stories\u2026": "Cole\xE7\xE3o verificada. Carregando not\xEDcias publicadas\u2026",
  "Received {received} published notes. Retrying {missing} missing notes\u2026": "{received} notas publicadas recebidas. Tentando novamente obter {missing} notas restantes\u2026",
  "Close menu": "Fechar menu",
  "Open menu": "Abrir menu",
  "Sources": "Fontes",
  "Choose news sources": "Escolha as fontes de not\xEDcias",
  "Enable all": "Ativar todas",
  "Your choices are saved in this browser.": "Suas escolhas s\xE3o salvas neste navegador.",
  "{enabled} of {total} enabled": "{enabled} de {total} ativas",
  "Search sources": "Buscar fontes",
  "No sources selected.": "Nenhuma fonte selecionada.",
  "No matching sources.": "Nenhuma fonte corresponde \xE0 busca.",
  "May require subscription": "Pode exigir assinatura",
  "{count} articles": "{count} not\xEDcias",
  "View {count} articles": "Ver {count} not\xEDcias",
  "Show fewer headlines": "Mostrar menos manchetes",
  "More headlines ({count})": "Mais manchetes ({count})",
  "Global headlines are currently unavailable.": "As manchetes est\xE3o indispon\xEDveis no momento.",
  "No headlines available in this collection.": "Nenhuma manchete dispon\xEDvel nesta cole\xE7\xE3o.",
  "Loading headlines\u2026": "Carregando manchetes\u2026",
  "Loading news\u2026": "Carregando not\xEDcias\u2026",
  "Loading courageous stories\u2026": "Carregando reportagens corajosas\u2026",
  "Loading the latest published collection\u2026": "Carregando a cole\xE7\xE3o mais recente\u2026",
  "Headlines unavailable.": "Manchetes indispon\xEDveis.",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "As reportagens est\xE3o indispon\xEDveis. Voc\xEA pode visitar a cole\xE7\xE3o da Stringer abaixo.",
  "Courageous stories are currently unavailable. Visit the Stringer collection below.": "As reportagens est\xE3o indispon\xEDveis no momento. Visite a cole\xE7\xE3o da Stringer abaixo.",
  "Could not check for updates. Keeping the previously loaded collection.": "N\xE3o foi poss\xEDvel verificar as atualiza\xE7\xF5es. A cole\xE7\xE3o anterior continua dispon\xEDvel.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "As not\xEDcias est\xE3o indispon\xEDveis. Tentaremos novamente automaticamente.",
  "This edition was last verified at {time}. Updates are unavailable; retrying automatically.": "Esta edi\xE7\xE3o foi verificada pela \xFAltima vez em {time}. As atualiza\xE7\xF5es est\xE3o indispon\xEDveis; tentaremos novamente automaticamente.",
  "Local time ({zone})": "Hor\xE1rio local ({zone})",
  "Publication date; source does not provide a confirmed time zone and time": "Data de publica\xE7\xE3o; a fonte n\xE3o informa hor\xE1rio e fuso confirmados",
  "Publication date unavailable": "Data de publica\xE7\xE3o indispon\xEDvel",
  "Date unavailable": "Data indispon\xEDvel",
  "{source}: refresh unavailable.{retained}": "{source}: atualiza\xE7\xE3o indispon\xEDvel.{retained}",
  " Showing previously collected stories.": " Exibindo not\xEDcias obtidas anteriormente.",
  " No stories available.": " Nenhuma not\xEDcia dispon\xEDvel.",
  "{count} unavailable": "{count} indispon\xEDveis",
  "{count} queued": "{count} na fila",
  "Read {title} at the original source": "Leia {title} na fonte original",
  "Atomstr mirror timestamp ({zone})": "Data informada pelo espelho Atomstr ({zone})",
  "via {network} / Atomstr": "via {network} / Atomstr",
  "Atomstr mirrors; these are not official publisher Nostr accounts.": "Espelhos do Atomstr; n\xE3o s\xE3o contas oficiais das fontes no Nostr.",
  "Image credits": "Cr\xE9ditos da imagem",
  "Image unavailable": "Imagem indispon\xEDvel",
  "Automatically suggested image": "Imagem sugerida automaticamente",
  "Headline images": "Imagens das manchetes",
  "Publisher photos require reuse permission. We look for reusable illustrations.": "Fotos das fontes exigem permiss\xE3o de reutiliza\xE7\xE3o. Buscamos ilustra\xE7\xF5es reutiliz\xE1veis.",
  "The image could not be loaded.": "N\xE3o foi poss\xEDvel carregar a imagem.",
  "The image is waiting to load.": "A imagem est\xE1 aguardando carregamento.",
  "Image lookup is unavailable for this headline.": "A busca de imagens est\xE1 indispon\xEDvel para esta manchete.",
  "Available image suggestions were skipped.": "As sugest\xF5es de imagem dispon\xEDveis foram ignoradas.",
  "Image search failed. {details}": "A busca de imagens falhou. {details}",
  "Image search is pending.": "A busca de imagens est\xE1 pendente.",
  "No reusable image found for this headline.": "Nenhuma imagem reutiliz\xE1vel foi encontrada para esta manchete.",
  "Feed status": "Estado das fontes",
  "Unavailable sources ({count})": "Fontes indispon\xEDveis ({count})",
  "Language": "Idioma",
  "Skip to news": "Ir para as not\xEDcias",
  "The Stringer Foundation home": "P\xE1gina inicial da The Stringer Foundation",
  "About": "Sobre",
  "Contact": "Contato",
  "Get involved": "Participe",
  "Main navigation": "Navega\xE7\xE3o principal",
  "Donate": "Doar",
  "Donate now": "Doe agora",
  "Home": "In\xEDcio",
  "Mission": "Miss\xE3o",
  "Who we are": "Quem somos",
  "Awards": "Pr\xEAmios",
  "Contact us": "Fale conosco",
  "World news": "Not\xEDcias do mundo",
  "Stringer social media": "Redes sociais da Stringer",
  "Stringer on Nostr via Primal": "Stringer no Nostr via Primal",
  "Stringer on Instagram": "Stringer no Instagram",
  "Stringer on Facebook": "Stringer no Facebook",
  "Stringer on LinkedIn": "Stringer no LinkedIn",
  "Stringer on YouTube": "Stringer no YouTube",
  "Stringer World News": "Stringer \u2014 Not\xEDcias em portugu\xEAs",
  "Around the world": "Em l\xEDngua portuguesa",
  "Global Newswire": "Not\xEDcias em portugu\xEAs",
  "Courageous Stories": "Reportagens corajosas",
  "Headlines from global publishers.": "Manchetes de fontes em l\xEDngua portuguesa.",
  "Beyond the headlines": "Al\xE9m das manchetes",
  "Stringer's Courageous Stories": "Reportagens corajosas da Stringer",
  "Reporting selected by The Stringer Foundation.": "Reportagens selecionadas pela The Stringer Foundation.",
  "Explore the Stringer collection": "Explore a cole\xE7\xE3o da Stringer",
  "Enable JavaScript to load the news collection, or": "Ative o JavaScript para carregar as not\xEDcias ou",
  "read Courageous Stories on Stringer\u2019s website": "leia as reportagens corajosas no site da Stringer",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "A The Stringer Foundation \xE9 uma organiza\xE7\xE3o sem fins lucrativos com estatuto 501(c)3 que lidera uma comunidade global de jornalistas corajosos. O seu modelo de impacto Journalism SOS oferece aos rep\xF3rteres estabilidade, visibilidade e seguran\xE7a essenciais. Os Pr\xEAmios Stringer aspiram a ser o principal pr\xEAmio mundial para jornalistas. EIN: 33-4278131",
  "Support courageous journalism": "Apoie o jornalismo corajoso",
  "Contribute to scaling up courageous journalism and nurturing the next generation of brave reporters.": "Contribua para ampliar o jornalismo corajoso e apoiar a pr\xF3xima gera\xE7\xE3o de rep\xF3rteres.",
  "Footer navigation": "Navega\xE7\xE3o do rodap\xE9",
  "Explore Stringer": "Conhe\xE7a a Stringer",
  "Our mission": "Nossa miss\xE3o",
  "Stringer Awards": "Pr\xEAmios Stringer",
  "Courageous stories": "Reportagens corajosas",
  "Stories belong to their original publishers. Follow each headline to read or watch the original reporting.": "As reportagens pertencem \xE0s fontes originais. Siga cada manchete para ler ou assistir \xE0 reportagem original.",
  "Preview images, including social media cards, belong to their rights holders. No endorsement or reuse rights implied. Rights or removal:": "As imagens de pr\xE9via, incluindo cart\xF5es de redes sociais, pertencem aos respectivos titulares. A exibi\xE7\xE3o n\xE3o implica endosso nem direitos de reutiliza\xE7\xE3o. Direitos ou remo\xE7\xE3o:"
};
var portugal = {
  "Get involved and support them.": "Participe e apoie-os.",
  "The Stringer Foundation is a 501(c)3 nonprofit leading a global community of courageous journalists. Its Journalism SOS impact model provides reporters with crucial stability, outreach, and safety. The Stringer Awards aim to be the premier global prize for journalists. EIN: 33-4278131": "A The Stringer Foundation \xE9 uma organiza\xE7\xE3o sem fins lucrativos com estatuto 501(c)3 que lidera uma comunidade global de jornalistas corajosos. O seu modelo de impacto Journalism SOS oferece aos rep\xF3rteres estabilidade, visibilidade e seguran\xE7a essenciais. Os Pr\xE9mios Stringer aspiram a ser o principal pr\xE9mio mundial para jornalistas. EIN: 33-4278131",
  "Loading \xB7 {seconds} s elapsed": "A carregar \xB7 {seconds} s decorridos",
  "loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories": "a carregar \xB7 {seconds} s decorridos \xB7 {received}/{total} not\xEDcias",
  "Checking for updates\u2026": "A verificar atualiza\xE7\xF5es\u2026",
  "Connecting to news relays\u2026": "A ligar aos relays de not\xEDcias\u2026",
  "Verified collection. Loading published stories\u2026": "Cole\xE7\xE3o verificada. A carregar not\xEDcias publicadas\u2026",
  "Your choices are saved in this browser.": "As suas escolhas ficam guardadas neste navegador.",
  "Search sources": "Pesquisar fontes",
  "No matching sources.": "Nenhuma fonte corresponde \xE0 pesquisa.",
  "May require subscription": "Pode exigir subscri\xE7\xE3o",
  "Donate now": "Fa\xE7a um donativo",
  "Donate": "Fazer um donativo",
  "Contact": "Contactos",
  "Get involved": "Participe",
  "Contact us": "Contactos",
  "Awards": "Pr\xE9mios",
  "Stringer Awards": "Pr\xE9mios Stringer",
  "Loading headlines\u2026": "A carregar manchetes\u2026",
  "Loading news\u2026": "A carregar not\xEDcias\u2026",
  "Loading courageous stories\u2026": "A carregar reportagens corajosas\u2026",
  "Loading the latest published collection\u2026": "A carregar a cole\xE7\xE3o mais recente\u2026",
  "Courageous stories unavailable. You can still visit the Stringer collection below.": "As reportagens est\xE3o indispon\xEDveis. Pode visitar a cole\xE7\xE3o da Stringer abaixo.",
  "The news collection is unavailable. We\u2019ll retry automatically.": "As not\xEDcias est\xE3o indispon\xEDveis. Voltaremos a tentar automaticamente.",
  "Local time ({zone})": "Hora local ({zone})",
  " Showing previously collected stories.": " A mostrar not\xEDcias obtidas anteriormente.",
  "Our mission": "A nossa miss\xE3o",
  "Explore the Stringer collection": "Explore a cole\xE7\xE3o da Stringer"
};
var EDITIONS = [
  { path: "", locale: "en-US", label: "English", direction: "ltr" },
  { path: "br", locale: "pt-BR", label: "Portugu\xEAs (Brasil)", direction: "ltr" },
  { path: "pt", locale: "pt-PT", label: "Portugu\xEAs (Portugal)", direction: "ltr" },
  { path: "fr", locale: "fr", label: "Fran\xE7ais", direction: "ltr" },
  { path: "es", locale: "es", label: "Espa\xF1ol", direction: "ltr" },
  { path: "ar", locale: "ar", label: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", direction: "rtl" },
  { path: "zh", locale: "zh", label: "\u4E2D\u6587", direction: "ltr" },
  { path: "ru", locale: "ru", label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", direction: "ltr" },
  { path: "nl", locale: "nl", label: "Nederlands", direction: "ltr" },
  { path: "de", locale: "de", label: "Deutsch", direction: "ltr" },
  { path: "sw", locale: "sw", label: "Kiswahili", direction: "ltr" }
];
var dictionaries = { fr: fr_default, es: es_default, ar: ar_default, zh: zh_default, ru: ru_default, nl: nl_default, de: de_default, sw: sw_default };
function localeForLanguage(language) {
  const normalized = language.toLowerCase();
  if (normalized === "pt-br") return "pt-BR";
  const base = normalized.split("-")[0];
  if (base === "pt") return "pt-PT";
  return EDITIONS.find((edition) => edition.locale === base)?.locale ?? "en-US";
}
function translator(language) {
  const locale2 = localeForLanguage(language);
  return (message, values = {}) => {
    const translated = locale2 === "pt-PT" ? portugal[message] ?? portuguese[message] ?? message : locale2 === "pt-BR" ? portuguese[message] ?? message : dictionaries[locale2]?.[message] ?? message;
    return translated.replace(/\{([a-zA-Z]+)\}/g, (whole, key) => values[key] === void 0 ? whole : String(values[key]));
  };
}

// atomstr-config.ts
var ATOMSTR_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1e3;

// portuguese-sources.ts
var PORTUGUESE_SOURCES = Object.freeze([
  { "id": "pt-actualidadereligiosa", "country": "PT", "name": "Actualidade Religiosa", "homepage": "https://actualidadereligiosa.blogspot.com", "feeds": [{ "url": "https://actualidadereligiosa.blogspot.com/feeds/posts/default?alt=rss", "pubkey": "95cd1be28e3093719d9ea4cb18b9dafcaecb1c6113706cf38d9f99db44122558" }] },
  { "id": "pt-agenciabrasil", "country": "BR", "name": "Ag\xEAncia Brasil", "homepage": "http://agenciabrasil.ebc.com.br", "feeds": [{ "url": "http://agenciabrasil.ebc.com.br/rss/economia/feed.xml", "pubkey": "cd9b1e5666bc80aea18becf6cf0e42062f219d515f5ad880422613ef4498b8a2" }, { "url": "http://agenciabrasil.ebc.com.br/rss/direitos-humanos/feed.xml", "pubkey": "48ef2837462cfddb2eed727c11620868c7a48c111d618831c28c59a60e90e354" }] },
  { "id": "pt-agendadopoder", "country": "BR", "name": "Agenda do Poder", "homepage": "https://agendadopoder.com.br", "feeds": [{ "url": "https://agendadopoder.com.br/feed/", "pubkey": "4273e9abb870526549c7fde955aae7c1029dde9457b6dd1c1a93bef21a058cc0" }] },
  { "id": "pt-airway", "country": "BR", "name": "Airway", "homepage": "https://www.airway.com.br", "feeds": [{ "url": "https://www.airway.com.br/feed", "pubkey": "692c6a84e21f4c29122b1bc5e87f317896cf3cb2d018bb3c6c2a4934030ee92b" }] },
  { "id": "pt-areabitcoin", "country": "BR", "name": "\xC1rea Bitcoin", "homepage": "https://blog.areabitcoin.com.br", "feeds": [{ "url": "https://blog.areabitcoin.com.br/feed", "pubkey": "b72af3bc977b870eb9d1024c94db79d69a1552a647c1239a959ac986f3adee63" }, { "url": "https://blog.areabitcoin.com.br/rss", "pubkey": "0d6a565bdd01b152c7d5f5ad5f7709c2bc05fecfac6f39f665f6d46a9abb7543" }] },
  { "id": "pt-autopapo", "country": "BR", "name": "AutoPapo", "homepage": "https://autopapo.com.br", "feeds": [{ "url": "https://autopapo.com.br/feed/", "pubkey": "9575ede1932622c20345cebca7c2e22758badb093b9610d248c695e74c23b4d8" }] },
  { "id": "pt-bcb", "country": "BR", "name": "Banco Central do Brasil", "homepage": "https://www.bcb.gov.br", "feeds": [{ "url": "https://www.bcb.gov.br/api/feed/sitebcb/sitefeeds/noticias", "pubkey": "ff60a7516e281bd39cae257c3811c62fed2620e7bbac9686c5f3ec8ae188431c" }] },
  { "id": "pt-blocktrends", "country": "BR", "name": "BlockTrends", "homepage": "https://blocktrends.com.br", "feeds": [{ "url": "https://blocktrends.com.br/feed", "pubkey": "f865b8e3548b6deebb8f7df4f3669d118159f6c1c4dc8de1b340fe0a1926953b" }, { "url": "https://blocktrends.com.br/rss", "pubkey": "603813a2dcc06dfc7887b732890f706d81a75acc7a3651b6310870b808eb234b" }] },
  { "id": "pt-bmcnews", "country": "BR", "name": "BMC News", "homepage": "https://bmcnews.com.br", "feeds": [{ "url": "https://bmcnews.com.br/feed/", "pubkey": "93c96c02bc9ac4b1910103edf7f2331a2243817274f44eded39be6f3739ef2fe" }] },
  { "id": "pt-bpmoney", "country": "BR", "name": "BP Money", "homepage": "https://bpmoney.com.br", "feeds": [{ "url": "https://bpmoney.com.br/feed/", "pubkey": "5e3f8857e40f3a4a9357e70f9b2157b825a721fcf02a40d09cae38460fc35a29" }] },
  { "id": "pt-camara", "country": "BR", "name": "C\xE2mara dos Deputados", "homepage": "https://www.camara.leg.br", "feeds": [{ "url": "https://www.camara.leg.br/noticias/rss/dinamico/ECONOMIA", "pubkey": "ac5b054e9edc027a2aa403661125893eebcd874318d81c16811b5506250ea4a9" }, { "url": "https://www.camara.leg.br/noticias/rss/ultimas-noticias", "pubkey": "68bcb38c3fe7588c039b537a4f93322a79baeae97b7388a8d044c3b41d95b142" }, { "url": "https://www.camara.leg.br/noticias/rss/dinamico/ELEICOES", "pubkey": "153d8c5cae3dc9399a459326047266adc47ed1d55f72b66fd18b1ecf7b428fef" }] },
  { "id": "pt-cnnbrasil", "country": "BR", "name": "CNN Brasil", "homepage": "https://www.cnnbrasil.com.br", "feeds": [{ "url": "https://www.cnnbrasil.com.br/feed/", "pubkey": "94a21e428ef1e48273a3d011b6a0ef8e9f77663546661e1b2f9acffa1d1a8d6e" }] },
  { "id": "pt-comboinfinito", "country": "BR", "name": "Combo Infinito", "homepage": "https://www.comboinfinito.com.br", "feeds": [{ "url": "https://www.comboinfinito.com.br/principal/feed/", "pubkey": "2d6f13cf18695c50cfcfec3e933b0ea8668d8ff40af9a82899da05aacf05f20f" }, { "url": "https://www.comboinfinito.com.br/principal/rss", "pubkey": "92bb85a5a13a3969c469d412811cc4eb84296c43332d097d1db803fb9133f96e" }, { "url": "https://www.comboinfinito.com.br/principal/feed", "pubkey": "266d5c0771b831622e6ce7a8ca8906a898ba82f987ae37e138453fe269a54fba" }] },
  { "id": "pt-concursosnobrasil", "country": "BR", "name": "Concursos no Brasil", "homepage": "https://concursosnobrasil.com", "feeds": [{ "url": "https://concursosnobrasil.com/feed/", "pubkey": "74e06a5e90e7319614d60586b6c7d39202893cd84d3c83960fc8cba7bafb71d7" }] },
  { "id": "pt-conexaopolitica", "country": "BR", "name": "Conex\xE3o Pol\xEDtica", "homepage": "https://www.conexaopolitica.com.br", "feeds": [{ "url": "https://www.conexaopolitica.com.br/feed", "pubkey": "bf93ad94b575216db38451be8a6a0811ae690c92a57bd677872d3821bc17d0a6" }] },
  { "id": "pt-conjur", "country": "BR", "name": "Consultor Jur\xEDdico", "homepage": "https://www.conjur.com.br", "feeds": [{ "url": "https://www.conjur.com.br/feed/", "pubkey": "d6546832c42ad76282942cb4975532ca8ff5e6833c8cb7b70d96439f9200e84e" }] },
  { "id": "pt-convergenciadigital", "country": "BR", "name": "Converg\xEAncia Digital", "homepage": "https://convergenciadigital.com.br", "feeds": [{ "url": "https://convergenciadigital.com.br/feed/", "pubkey": "b84ef6c32ae8cc3324acc9df311ff7423f93b2906fca599015e66a15394591cc" }] },
  { "id": "pt-correiobraziliense", "country": "BR", "name": "Correio Braziliense", "homepage": "https://www.correiobraziliense.com.br", "feeds": [{ "url": "https://www.correiobraziliense.com.br/feed", "pubkey": "e530edde9b9bcb1d38c6750fadc4e4e276ce7b899becd28b2e522fa211f4eb38" }, { "url": "https://bsky.app/profile/correiocb.bsky.social/rss", "pubkey": "cab418d67811b26e891fd7c0700e132c9f175c85eec75b0e855170daf12467f9", "social": "Bluesky" }] },
  { "id": "pt-criptofacil", "country": "BR", "name": "CriptoF\xE1cil", "homepage": "https://www.criptofacil.com", "feeds": [{ "url": "https://www.criptofacil.com/feed/", "pubkey": "8c5425fca0bfa585fae6e1f86217f33fa37324df953c736ddc2d15ff5c4d8908" }] },
  { "id": "pt-crusoe", "country": "BR", "name": "Cruso\xE9", "homepage": "https://crusoe.com.br", "feeds": [{ "url": "https://crusoe.com.br/feed/", "pubkey": "3b156efe76bfcbb1beac8aa25bdadb18f0bd890afa6d77e2660ee3881c4b3fe3" }] },
  { "id": "pt-desbugados", "country": "BR", "name": "Desbugados", "homepage": "https://desbugados.com.br", "feeds": [{ "url": "https://desbugados.com.br/atom.xml", "pubkey": "9026d985a84509fce8d83adb35112c3bad2337fa953285349ba56b04c9924c4b" }] },
  { "id": "pt-diariodobrasilnoticias", "country": "BR", "name": "Di\xE1rio do Brasil Not\xEDcias", "homepage": "https://diariodobrasilnoticias.com.br", "feeds": [{ "url": "https://diariodobrasilnoticias.com.br/rss", "pubkey": "8c78efe9cc3355de01c59af679d98d23754a69b9509651500fa95c8e4a073900" }] },
  { "id": "pt-diariodotransporte", "country": "BR", "name": "Di\xE1rio do Transporte", "homepage": "https://diariodotransporte.com.br", "feeds": [{ "url": "https://diariodotransporte.com.br/feed/", "pubkey": "41b6f0a937ae6891866a4e5ab4dff5f5b38076839a36d6be4f8e81ca3c09af1e" }] },
  { "id": "pt-diolinux", "country": "BR", "name": "Diolinux Plus", "homepage": "https://plus.diolinux.com.br", "feeds": [{ "url": "https://plus.diolinux.com.br/c/noticias-tecnologia/20.rss", "pubkey": "008c381c154110eb19618e9dfd421ca78cf3a7b3dfb0c87d323bc176e892ec57" }] },
  { "id": "pt-direitaonline", "country": "BR", "name": "Direita Online", "homepage": "https://direitaonline.com.br", "feeds": [{ "url": "https://direitaonline.com.br/rss", "pubkey": "1fd02acc609309e859baabc79e1525c5994409156eef9cf015e15bc3554bf7c9" }, { "url": "https://direitaonline.com.br/feed/", "pubkey": "ccb6ff128ce8d371e60304532df0f4b188b0229d39eacf6d520a2d304c57dd90" }] },
  { "id": "pt-epochtimes", "country": "BR", "name": "Epoch Times Brasil", "homepage": "https://www.epochtimes.com.br", "feeds": [{ "url": "https://www.epochtimes.com.br/rss-feeds", "pubkey": "82f8ff1a9860cdcee110a48ff18ad47129f61063face346244e18e2505777377" }] },
  { "id": "pt-estadao", "country": "BR", "name": "Estad\xE3o (perfil Bluesky)", "homepage": "https://bsky.app/profile/estadao.com.br", "feeds": [{ "url": "https://bsky.app/profile/estadao.com.br/rss", "pubkey": "c1fe1bc5c17d3b1a6f1944e8b58872fc0da975bc9b65bb62a0fe868d0e1800cf", "social": "Bluesky" }] },
  { "id": "pt-em", "country": "BR", "name": "Estado de Minas", "homepage": "https://www.em.com.br", "feeds": [{ "url": "https://www.em.com.br/feed", "pubkey": "7d67e49b3c3ca2f0019c3d98c08f49f80bae2e5562655678fc527d52d6e88e21" }] },
  { "id": "pt-estrategiaconcursos", "country": "BR", "name": "Estrat\xE9gia Concursos", "homepage": "https://www.estrategiaconcursos.com.br", "feeds": [{ "url": "https://www.estrategiaconcursos.com.br/blog/concursos/rj/feed/", "pubkey": "b9610843680c8c38321037274abc1356c09931959fe9a7bba62e668ea34e777a" }, { "url": "https://www.estrategiaconcursos.com.br/blog/concursos/sp/feed/", "pubkey": "0bd67f90ebe0e74ce1a5d207e5c177707b0e190108b7839e4a738a43dfe2b73d" }] },
  { "id": "pt-euronews", "name": "Euronews em portugu\xEAs", "homepage": "https://pt.euronews.com", "feeds": [{ "url": "https://pt.euronews.com/rss", "pubkey": "0cd54221d5ca8405cbf7761de3f1a0d0c02f92fdb024b299a0f4093bce9e714f" }] },
  { "id": "pt-expresso", "country": "PT", "name": "Expresso", "homepage": "https://rss.impresa.pt", "feeds": [{ "url": "https://rss.impresa.pt/feed/latest/expresso.rss", "pubkey": "f7f3321e337343168bbccb8d8b7e10fe1a2692e86176766adb855528d52e96a9" }] },
  { "id": "pt-extra", "country": "BR", "name": "Extra (perfil Bluesky)", "homepage": "https://bsky.app/profile/jornal-extra.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/jornal-extra.bsky.social/rss", "pubkey": "bacd113c9ad75a138b6413f8f348c18578123ba527ba5e6f471313281a54db92", "social": "Bluesky" }] },
  { "id": "pt-fernandoulrich", "country": "BR", "name": "Fernando Ulrich (espelho social)", "homepage": "https://nitter.poast.org", "feeds": [{ "url": "https://nitter.poast.org/fernandoulrich/rss", "pubkey": "6f7deaa0f1551292bd7ef0d8c6e961fbb66eaa13037438e895ebdf3c3ec26e08", "social": "espelho social" }] },
  { "id": "pt-flowgames", "country": "BR", "name": "Flow Games", "homepage": "https://flowgames.gg", "feeds": [{ "url": "https://flowgames.gg/feed/", "pubkey": "dc68ed2a527b21bc56fae87177fad0065336253567604f84dffe7dc9233242e8" }, { "url": "https://flowgames.gg/rss", "pubkey": "2c92282a4015eb77e6501b52ef4a0d463904accce1b05100e31f627cb4d82cc5" }] },
  { "id": "pt-flup", "country": "PT", "name": "FLUP \u2014 Universidade do Porto", "homepage": "https://sigarra.up.pt", "feeds": [{ "url": "https://sigarra.up.pt/flup/noticias_web.rss?p_grupo_noticias=24", "pubkey": "d43e5b1fb9d49dd50fdd40380f74b91d63e448e9837df272da7fa212da1c8611" }] },
  { "id": "pt-folha", "country": "BR", "name": "Folha de S.Paulo", "homepage": "https://bsky.app/profile/folha.com", "feeds": [{ "url": "https://bsky.app/profile/folha.com/rss", "pubkey": "c114d0747af9557c95f80f3a26a1b1aaa7b7c959b459cdd4d353b9dcdefe883f", "social": "Bluesky" }, { "url": "https://feeds.folha.uol.com.br/poder/rss091.xml", "pubkey": "0d4920863a3fdb694910c77a8380134e1a8bd728e8bde49559649d186acbfef7" }, { "url": "https://feeds.folha.uol.com.br/emcimadahora/rss091.xml", "pubkey": "da45c2d17ace835f8d78990c293995e7b73ee87e58cec40bc408c637d2488d65" }, { "url": "https://feeds.folha.uol.com.br/mercado/rss091.xml", "pubkey": "b833768ba6022e399800da68b2dcd487b934916cd5dcc15506e9e6252acc910f" }, { "url": "https://feeds.folha.uol.com.br/tec/rss091.xml", "pubkey": "feb43e41005e9fd537def140a19222d00cc2e1c3cc234f7c955d6cc1631ec941" }] },
  { "id": "pt-gameplayscassi", "country": "BR", "name": "Gameplayscassi", "homepage": "https://gameplayscassi.com.br", "feeds": [{ "url": "https://gameplayscassi.com.br/rss", "pubkey": "7480d25eb1073e0456842c3783e338618433a10fb5e5aaa349330b37a1171cfa" }] },
  { "id": "pt-gazetabrasil", "country": "BR", "name": "Gazeta Brasil", "homepage": "https://gazetabrasil.com.br", "feeds": [{ "url": "https://gazetabrasil.com.br/feed", "pubkey": "6da9b80c4ab7609dd52d24f0263b73e658a30b2894615f38984f83662aeb0906" }] },
  { "id": "pt-gazetadopovo", "country": "BR", "name": "Gazeta do Povo", "homepage": "https://www.gazetadopovo.com.br", "feeds": [{ "url": "https://www.gazetadopovo.com.br/feed/rss/economia.xml", "pubkey": "cdcbf1384f16d8a072b5b16c8f9493875b6de2449c8e160128a7b11ee735fa8a" }, { "url": "https://www.gazetadopovo.com.br/feed/rss/mundo.xml", "pubkey": "2510e87290cecb6698380d5a032c2db324fb6ad2ea60288658f0fc73266ef862" }] },
  { "id": "pt-gazetaesportiva", "country": "BR", "name": "Gazeta Esportiva", "homepage": "https://www.gazetaesportiva.com", "feeds": [{ "url": "https://www.gazetaesportiva.com/feed", "pubkey": "a4b4449462deebce47aaeb734e9d696733504429855476d951d142761ddcdef4" }, { "url": "https://www.gazetaesportiva.com/feed/", "pubkey": "d6aac790b04b58862c9375be01ccc9956ed24a1c371229ad717aca877277035c" }, { "url": "https://www.gazetaesportiva.com/rss", "pubkey": "5e70920cf87dd90648445de1590e1171c481b2684f0e1146dcdaae55b8fe708b" }, { "url": "https://www.gazetaesportiva.com/futebol/futebol-internacional/feed/", "pubkey": "583f24ca3842533bd95779c27f754237668dd08fd69cd851340831663380e2fa" }, { "url": "https://www.gazetaesportiva.com/futebol/futebol-internacional/feed/rss", "pubkey": "d32aa70cc0938184a386475be5776f332f44647cc2413d60624d565ad7c6ca62" }] },
  { "id": "pt-ge", "country": "BR", "name": "ge", "homepage": "https://ge.globo.com", "feeds": [{ "url": "https://ge.globo.com/ESP/Noticia/Rss/0,,AS0-4271,00.xml", "pubkey": "531cd3a882a16803f13d8a60e5bcabf03e3f51c31a82a349e1fc7f292dcef4bc" }, { "url": "https://bsky.app/profile/geglobooficial.bsky.social/rss", "pubkey": "d25605406071af76a5ad5b35d5da1bc5f1946836b53d2b18be17af3d71f02952", "social": "Bluesky" }] },
  { "id": "pt-globonews", "country": "BR", "name": "GloboNews (perfil Bluesky)", "homepage": "https://bsky.app/profile/globo-news.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/globo-news.bsky.social/rss", "pubkey": "fd782540366f8b1307292c85d1eee05a79b21cc362188dcc3ab7727f44cebc9f", "social": "Bluesky" }] },
  { "id": "pt-gov", "country": "BR", "name": "Governo do Brasil", "homepage": "https://www.gov.br", "feeds": [{ "url": "https://www.gov.br/pt-br/noticias/financas-impostos-e-gestao-publica/RSS", "pubkey": "2191429dc68c051f8d779daccc61b9dc18465925ba6e7ef408ecf0dd4bcfcbcd" }, { "url": "https://www.gov.br/pt-br/noticias/mais-noticias/RSS", "pubkey": "71b7bd72834d553f5c5f38a4d5c40d768a8a6ffc45326a00e42266827e047732" }] },
  { "id": "pt-grandepremio", "country": "BR", "name": "Grande Pr\xEAmio", "homepage": "https://bsky.app/profile/grandepremio.com.br", "feeds": [{ "url": "https://bsky.app/profile/grandepremio.com.br/rss", "pubkey": "468591a5108da268008de2568425ba246f08001c4321401c2de2446905f62490", "social": "Bluesky" }] },
  { "id": "pt-hardware", "country": "BR", "name": "Hardware.com.br", "homepage": "https://www.hardware.com.br", "feeds": [{ "url": "https://www.hardware.com.br/feed/", "pubkey": "5d786d8180f75d9bdfa183ef5585a1e59b15d61cef9f5e38f48827e6421fd606" }] },
  { "id": "pt-infodefportugal", "country": "PT", "name": "InfodefPORTUGAL (Telegram)", "homepage": "https://ch2rss.fflow.net", "feeds": [{ "url": "https://ch2rss.fflow.net/infodefPORTUGAL", "pubkey": "af7347bd7c45c618e2b7dbffcda57662965e157353d32676e63d42d481d11143", "social": "Telegram" }] },
  { "id": "pt-infomoney", "country": "BR", "name": "InfoMoney", "homepage": "https://bsky.app/profile/infomoneyoficial.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/infomoneyoficial.bsky.social/rss", "pubkey": "7c3192f3af0bed82512473b8fe8e50665f288bd0166aeff67ded91a0dff2440b", "social": "Bluesky" }, { "url": "https://www.infomoney.com.br/feed/", "pubkey": "be89769026a50d3d853802718afce01c4524afa1df5ac04d49f25f6511336fb5" }] },
  { "id": "pt-inmet", "country": "BR", "name": "INMET", "homepage": "https://bsky.app/profile/inmet.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/inmet.bsky.social/rss", "pubkey": "25650be7018d673192cde103a186c7e83e508c8dfb838c50939bf5567f85889e", "social": "Bluesky" }, { "url": "https://apiprevmet3.inmet.gov.br/avisos/rss", "pubkey": "4b1f3a00aa9998edc5b4d1709fe199739e9fad7022867b363a8e6c769735d959" }] },
  { "id": "pt-inovacaotecnologica", "country": "BR", "name": "Inova\xE7\xE3o Tecnol\xF3gica", "homepage": "https://bsky.app/profile/inovacaotecnologica.com.br", "feeds": [{ "url": "https://bsky.app/profile/inovacaotecnologica.com.br/rss", "pubkey": "fcb146d4296c101fdf31434021f3c13394e7dbd30c1ca291f485107f2fe39fe1", "social": "Bluesky" }] },
  { "id": "pt-institutolibertario", "country": "BR", "name": "Instituto Libert\xE1rio Crist\xE3o", "homepage": "https://institutolibertariocristao.org", "feeds": [{ "url": "https://institutolibertariocristao.org/feed", "pubkey": "cfaaf350b75eb095b41dd31fc42166e3ed1d5dd05b9c50f16053ad86bc2857cd" }, { "url": "https://institutolibertariocristao.org/rss", "pubkey": "cbd85ff7e91539cb07dc3ec5b7dcf0fdc42d6791a2fff00008b254031b476779" }, { "url": "https://institutolibertariocristao.org/category/artigos/feed", "pubkey": "e54bedc40c5709be15e1eb0c9de7db7658066894f45e153a2aae65590c07076b" }] },
  { "id": "pt-rothbardbrasil", "country": "BR", "name": "Instituto Rothbard Brasil", "homepage": "https://rothbardbrasil.com", "feeds": [{ "url": "https://rothbardbrasil.com/feed", "pubkey": "596b0dec684ce8878eefc00e1d5095bbae1ae71aa600662aac51ff8c4f9e26d5" }] },
  { "id": "pt-investnews", "country": "BR", "name": "InvestNews", "homepage": "https://investnews.com.br", "feeds": [{ "url": "https://investnews.com.br/feed", "pubkey": "bf250cd8978cc1c7ae3a480fb7bbffae218931fb9215b21370be5ca30f03b129" }] },
  { "id": "pt-istoe", "country": "BR", "name": "Isto\xC9 (perfil Bluesky)", "homepage": "https://bsky.app/profile/istoeonline.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/istoeonline.bsky.social/rss", "pubkey": "b04ee038ae02d03d695953df16520645543e84e6be0d25b8e1f915139df24dfc", "social": "Bluesky" }] },
  { "id": "pt-usp", "country": "BR", "name": "Jornal da USP", "homepage": "https://jornal.usp.br", "feeds": [{ "url": "https://jornal.usp.br/feed/", "pubkey": "d108d3f1b901406bf9bf4923a2c96b6bc0214c57f01fe9d92b93bd7817b415eb" }] },
  { "id": "pt-jornaldr1", "country": "BR", "name": "Jornal DR1", "homepage": "https://jornaldr1.com.br", "feeds": [{ "url": "https://jornaldr1.com.br/feed/", "pubkey": "2a6034ed227c20b22ba03cd5bcade671850571305f1c88933aef4fe15592f137" }] },
  { "id": "pt-jovempan", "country": "BR", "name": "Jovem Pan", "homepage": "https://jovempan.com.br", "feeds": [{ "url": "https://jovempan.com.br/feed", "pubkey": "5f1603dfa34f70b7dcec45025ec9e9e96cdde0791ba719bc923a224436c2b0b3" }] },
  { "id": "pt-jovempanesporte", "country": "BR", "name": "Jovem Pan Esporte (perfil Bluesky)", "homepage": "https://bsky.app/profile/jovempanesporte.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/jovempanesporte.bsky.social/rss", "pubkey": "8a40d77e1d3339ad2430e37a27bc51acdbc5b370af9fd7866e0a71ad97b15103", "social": "Bluesky" }] },
  { "id": "pt-livecoins", "country": "BR", "name": "Livecoins", "homepage": "https://livecoins.com.br", "feeds": [{ "url": "https://livecoins.com.br/feed/", "pubkey": "eac855b64a8cc46e279c77d3bffc0e69be787dc76663a0351884869e725fb996" }, { "url": "https://livecoins.com.br/feed/rss", "pubkey": "18bc884edb5cd91aa29ec7981324ffbe74e0b9c5dcd5428fa03f2a01bd5ece02" }, { "url": "https://livecoins.com.br/bitcoin/feed", "pubkey": "a8f48dc566c3325bde3a3e989522195bd796af118ff7c9505d8a3c03f9f51930" }] },
  { "id": "pt-megacurioso", "country": "BR", "name": "Mega Curioso", "homepage": "https://strapi.megacurioso.com.br", "feeds": [{ "url": "https://strapi.megacurioso.com.br/api/feed/10", "pubkey": "2d3d962736bfa7ff2557f25838ce11cf25483b5f7e877fee8b4b54d4f12bfefd" }] },
  { "id": "pt-metropoles", "country": "BR", "name": "Metr\xF3poles", "homepage": "https://bsky.app/profile/metropoles.com", "feeds": [{ "url": "https://bsky.app/profile/metropoles.com/rss", "pubkey": "5f03a9cad7e9c4c2b859e0f0632bad3e104304d95716af1814327d5a9d6711aa", "social": "Bluesky" }] },
  { "id": "pt-metsul", "country": "BR", "name": "MetSul", "homepage": "https://bsky.app/profile/metsul.com", "feeds": [{ "url": "https://bsky.app/profile/metsul.com/rss", "pubkey": "cca5c77f6e914ddd671c2bfc394f7eeb6212b09d082eb8f2974eb0bf50e26dd8", "social": "Bluesky" }] },
  { "id": "pt-meups", "country": "BR", "name": "MeuPlayStation", "homepage": "https://meups.com.br", "feeds": [{ "url": "https://meups.com.br/feed/", "pubkey": "62a4f993934dee97823c13c69ba3366d0cc7551017a50cdb524f8f41d79e3ceb" }, { "url": "https://meups.com.br/rss", "pubkey": "282e04ca1e9bcea38e2449ac6568a5399eab8da3c3403ff5589e43156f3913de" }] },
  { "id": "pt-mundoconectado", "country": "BR", "name": "Mundo Conectado", "homepage": "https://www.mundoconectado.com.br", "feeds": [{ "url": "https://www.mundoconectado.com.br/feed/", "pubkey": "509987a148a2cc75b540cb60bb0807751aeff7f1c81a33ebef63b5b9c04909ac" }] },
  { "id": "pt-neofeed", "country": "BR", "name": "NeoFeed", "homepage": "https://neofeed.com.br", "feeds": [{ "url": "https://neofeed.com.br/feed/", "pubkey": "3332220e206c693b68f075b57df6e6b1660c72b161d62ca8115b5df015ed9876" }] },
  { "id": "pt-noticiasaominuto", "country": "BR", "name": "Not\xEDcias ao Minuto", "homepage": "https://www.noticiasaominuto.com.br", "feeds": [{ "url": "https://www.noticiasaominuto.com.br/rss/ultima-hora", "pubkey": "edce5dcaa82a4621373ef1815e6d903622a6ce558b6a6333e547aabfc1b17abf" }] },
  { "id": "pt-oantagonista", "country": "BR", "name": "O Antagonista", "homepage": "https://oantagonista.com.br", "feeds": [{ "url": "https://oantagonista.com.br/ultimas-noticias/feed/", "pubkey": "80d5c3ff9ca2c2f382316e2fae9ee9b0919925e01bb5c600cf738e0cd862d60d" }, { "url": "https://oantagonista.com.br/feed/", "pubkey": "26a798c59a809061ca427022a4d229821430ce9367f09846dbf767b3308c7bc9" }] },
  { "id": "pt-odia", "country": "BR", "name": "O Dia", "homepage": "https://odia.ig.com.br", "feeds": [{ "url": "https://odia.ig.com.br/_conteudo/ultimas-noticias/rss.xml", "pubkey": "f59723d7b51c6005e586e55d44d6459bb9829abc51a1a2ec4503e7db9a3d8e49" }] },
  { "id": "pt-observador", "country": "PT", "name": "Observador", "homepage": "https://observador.pt", "feeds": [{ "url": "https://observador.pt/feed/", "pubkey": "32417afec283da57878db430b24445339b2530a24336c6e4ddc08c523839790f" }] },
  { "id": "pt-ogol", "country": "BR", "name": "oGol", "homepage": "https://www.ogol.com.br", "feeds": [{ "url": "https://www.ogol.com.br/rss/noticias.php", "pubkey": "e58d33cd89d9281dd1f2e13897e98a899f314a1190cfe1d469961693a0b05f30" }] },
  { "id": "pt-olhardigital", "country": "BR", "name": "Olhar Digital", "homepage": "https://olhardigital.com.br", "feeds": [{ "url": "https://olhardigital.com.br/feed", "pubkey": "cdc291d23cf474d7deca5da70b591baefbef9e0f08e9a8a7b939c19ef01c66df" }, { "url": "https://olhardigital.com.br/feed/", "pubkey": "f3bc3a5ed8c8294cc4f6f30f71f7bb89a018ec8941a90e49befb1ccc9e25024d" }] },
  { "id": "pt-omelete", "country": "BR", "name": "Omelete", "homepage": "https://bsky.app/profile/omelete.com.br", "feeds": [{ "url": "https://bsky.app/profile/omelete.com.br/rss", "pubkey": "136acf9d7d05e11f6ee7c72269ea889f86075904b1fa0a14535507e873ab921e", "social": "Bluesky" }] },
  { "id": "pt-fapesp", "country": "BR", "name": "Pesquisa FAPESP", "homepage": "https://revistapesquisa.fapesp.br", "feeds": [{ "url": "https://revistapesquisa.fapesp.br/feed/", "pubkey": "c6db055b40e0ed366b6c317080bbf27d57cc644bc434b41232c956f519267c74" }] },
  { "id": "pt-phvox", "country": "BR", "name": "PHVOX", "homepage": "https://news.phvox.com.br", "feeds": [{ "url": "https://news.phvox.com.br/feed", "pubkey": "cbb62fa6f3846c2f9b8b33a4cfe8e4744cc6d73171e266ac2c230a428b2a2f07" }] },
  { "id": "pt-piaui", "country": "BR", "name": "piau\xED", "homepage": "https://piaui.uol.com.br", "feeds": [{ "url": "https://piaui.uol.com.br/feed", "pubkey": "1f11c51a1c2a7e14e5e6cd8cebf12624a019b7deef83a9e9b3902827f512808e" }] },
  { "id": "pt-pleno", "country": "BR", "name": "Pleno.News", "homepage": "https://pleno.news", "feeds": [{ "url": "https://pleno.news/rss", "pubkey": "eb4a5b7cced0e18c54f54572450b5581193261e983a9739c78e964e0f92adba5" }] },
  { "id": "pt-poder360", "country": "BR", "name": "Poder360", "homepage": "https://www.poder360.com.br", "feeds": [{ "url": "https://www.poder360.com.br/feed", "pubkey": "096ec6d4c8be83e54d04a124cdbd77a6e3865f6758897e85e2b600dd90d22fd6" }] },
  { "id": "pt-contabeis", "country": "BR", "name": "Portal Cont\xE1beis", "homepage": "https://www.contabeis.com.br", "feeds": [{ "url": "https://www.contabeis.com.br/rss/noticias", "pubkey": "e1e91c372d58c5c00c1c42720e312c7ced06a0fb7a3e09a96ad9868178aa6407" }] },
  { "id": "pt-portaldobitcoin", "country": "BR", "name": "Portal do Bitcoin", "homepage": "https://portaldobitcoin.uol.com.br", "feeds": [{ "url": "https://portaldobitcoin.uol.com.br/feed", "pubkey": "e8cee057899e3eab03997e020bcb01c5e4d8ce58875fa6e645db1b545e5f2467" }] },
  { "id": "pt-pplware", "country": "PT", "name": "Pplware", "homepage": "https://pplware.sapo.pt", "feeds": [{ "url": "https://pplware.sapo.pt/feed/", "pubkey": "235762a604ddfcb6fc2106a3e00bf125aea7e227035e904713636cfef5291f41" }] },
  { "id": "pt-publico", "country": "PT", "name": "P\xFAblico", "homepage": "https://feeds.feedburner.com", "feeds": [{ "url": "https://feeds.feedburner.com/PublicoRSS", "pubkey": "410006efd0a4098c12e10e8011a22073cbe724c8bf137d95c9b016458a3e5230" }, { "url": "https://feeds.feedburner.com/PublicoRSS.rss", "pubkey": "e7abc3da18ed5f52bdae8cce00eb0f3699f8d8f5148e73af3d2bf307b34878c3" }] },
  { "id": "pt-quatrorodas", "country": "BR", "name": "Quatro Rodas", "homepage": "https://quatrorodas.abril.com.br", "feeds": [{ "url": "https://quatrorodas.abril.com.br/feed", "pubkey": "ed41bd3b391e5814457d41aee80225d2ce75f17e806aa67c23aa205e5f0f1b68" }] },
  { "id": "pt-r7", "country": "BR", "name": "R7 (perfil Bluesky)", "homepage": "https://bsky.app/profile/portal-r7.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/portal-r7.bsky.social/rss", "pubkey": "b7a6d97be1ee57bd1ee5ab7f1ce8e3bc7537b8a40effed2bee10fb1d982e0ff5", "social": "Bluesky" }] },
  { "id": "pt-rapaduratech", "country": "BR", "name": "Rapadura Tech", "homepage": "https://rapaduratech.com.br", "feeds": [{ "url": "https://rapaduratech.com.br/feed/", "pubkey": "de10b9618293be4d1f446ad8b9c639e7793c47379eefbc773940285244599a81" }] },
  { "id": "pt-revistacarro", "country": "BR", "name": "Revista Carro", "homepage": "https://revistacarro.com.br", "feeds": [{ "url": "https://revistacarro.com.br/feed", "pubkey": "4651f6ba06c9ed58d6b4c47d46827ae29479f817f5eb394322f3972ad62cac00" }] },
  { "id": "pt-rtbrasil", "country": "BR", "name": "RT Brasil (perfil Bluesky)", "homepage": "https://bsky.app/profile/rtbrasil.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/rtbrasil.bsky.social/rss", "pubkey": "6504461c1f49503b8de2a991aefd4fff5f72cc257cba791d978d54a2411ef4ae", "social": "Bluesky" }] },
  { "id": "pt-tek", "country": "PT", "name": "SAPO Tek", "homepage": "https://tek.sapo.pt", "feeds": [{ "url": "https://tek.sapo.pt/feed/", "pubkey": "df096d11f62e324809ccffd2a4de32149d52407b1e03cc41d42a81b11b8b1814" }] },
  { "id": "pt-setemargens", "country": "PT", "name": "Sete Margens", "homepage": "https://setemargens.com", "feeds": [{ "url": "https://setemargens.com/feed/", "pubkey": "7e1e04ee3234636d22feace9251804f258d160acdd73155f7a4b7afa00308a7e" }] },
  { "id": "pt-sportbuzz", "country": "BR", "name": "SportBuzz", "homepage": "https://sportbuzz.com.br", "feeds": [{ "url": "https://sportbuzz.com.br/feed/", "pubkey": "8ae206b5445d0046b8870fd93a418d915769bd170668e18639baca0dca5bd39e" }] },
  { "id": "pt-stj", "country": "BR", "name": "Superior Tribunal de Justi\xE7a", "homepage": "https://res.stj.jus.br", "feeds": [{ "url": "https://res.stj.jus.br/hrestp-c-portalp/RSS.xml", "pubkey": "4b018600629d9ecdff40c1fa89b805d5e3da092dff7c75da2bd73ad8997cfd50" }] },
  { "id": "pt-terrabrasilnoticias", "country": "BR", "name": "Terra Brasil Not\xEDcias", "homepage": "https://terrabrasilnoticias.com", "feeds": [{ "url": "https://terrabrasilnoticias.com/feed", "pubkey": "7faac2c00a0cdec0b2fd165d74e28ed2df919fd4e96f64526853a221868d18f2" }] },
  { "id": "pt-theinvestor", "country": "BR", "name": "The Investor", "homepage": "https://theinvestor.com.br", "feeds": [{ "url": "https://theinvestor.com.br/feed", "pubkey": "96e445f633367d5e8d045bc5a98000879d78ee42abfdceee9244e910893f620b" }] },
  { "id": "pt-umdoisesportes", "country": "BR", "name": "UmDois Esportes", "homepage": "https://www.umdoisesportes.com.br", "feeds": [{ "url": "https://www.umdoisesportes.com.br/feed/", "pubkey": "e30b7dce07c8b99ebeba50e2a4d57df37deeca5f670478427668ff0f92581aa4" }] },
  { "id": "pt-unifesp", "country": "BR", "name": "Unifesp \u2014 Reposit\xF3rio", "homepage": "https://repositorio.unifesp.br", "feeds": [{ "url": "https://repositorio.unifesp.br/server/opensearch/search?format=atom&scope=687744bf-d44a-404f-b3ce-f8bbd8680fdd&query=*", "pubkey": "a6cd1d5b4b6ae116c400a84f1cc47f73e89e4fa503a8e9ea002864c4a3da5f91" }, { "url": "https://repositorio.unifesp.br/server/opensearch/search?format=atom&scope=451c59da-a5b6-45ef-a92b-63e71ef79e38&query=*", "pubkey": "99361519a671fc3e899d7a21f1d67042a2dfb25fe9ca0eb33170048487769800" }] },
  { "id": "pt-up", "country": "PT", "name": "Universidade do Porto", "homepage": "https://noticias.up.pt", "feeds": [{ "url": "https://noticias.up.pt/feed/", "pubkey": "d8b138c53e0dec30ca1cfa402c326546dca160092badac7965315b9ea55b3f46" }] },
  { "id": "pt-uol", "country": "BR", "name": "UOL (perfil Bluesky)", "homepage": "https://bsky.app/profile/uol.com.br", "feeds": [{ "url": "https://bsky.app/profile/uol.com.br/rss", "pubkey": "7ce27f6cd913c0ee38bbeae74900b63991e586e31ec074ec56f1a16a992b0f21", "social": "Bluesky" }] },
  { "id": "pt-valor", "country": "BR", "name": "Valor Econ\xF4mico (perfil Bluesky)", "homepage": "https://bsky.app/profile/valoreconomico.bsky.social", "feeds": [{ "url": "https://bsky.app/profile/valoreconomico.bsky.social/rss", "pubkey": "e4426249d7d0d3142caa305afc4d536997e575b0c7810abab7fc36b1bacb9ef2", "social": "Bluesky" }] },
  { "id": "pt-vrum", "country": "BR", "name": "Vrum", "homepage": "https://www.vrum.com.br", "feeds": [{ "url": "https://www.vrum.com.br/feed", "pubkey": "9794253dafecd41fde23e8753dd37c4efc4d3f15ef73d4a7641b464932b630e9" }] },
  { "id": "pt-willtirando", "country": "BR", "name": "Will Tirando", "homepage": "http://www.willtirando.com.br", "feeds": [{ "url": "http://www.willtirando.com.br/rss/", "pubkey": "94146551bb0fbc474f220496ac550e0f324d71f6dd1683fd7fae8f5ae757203f" }] }
].map((source) => Object.freeze({ ...source, feeds: Object.freeze(source.feeds.map((feed) => Object.freeze(feed))) })));

// sources/fr.ts
var fr_default2 = [
  {
    "id": "fr-le-monde",
    "name": "Le Monde",
    "homepage": "https://www.lemonde.fr",
    "feeds": [
      {
        "url": "https://www.lemonde.fr/rss/une.xml",
        "pubkey": "71b09828e771b5342ce6b86e69d7e55d33bbb8b00f1f80c2257b6d4c3dca8bc5"
      }
    ]
  },
  {
    "id": "fr-franceinfo",
    "name": "franceinfo",
    "homepage": "https://www.francetvinfo.fr",
    "feeds": [
      {
        "url": "https://www.francetvinfo.fr/titres.rss",
        "pubkey": "211dd9b4482d7869b6c55b88828e7e66ecc1127890e0a9fa14c594fd9fff0558"
      }
    ]
  },
  {
    "id": "fr-le-figaro",
    "name": "Le Figaro",
    "homepage": "https://www.lefigaro.fr",
    "feeds": [
      {
        "url": "https://www.lefigaro.fr/rss/figaro_actualites.xml",
        "pubkey": "8e229ea2bf1aadbabbe2d1874c85ab9ae949b30a8a225d722432dd5147b28c5d"
      }
    ]
  },
  {
    "id": "fr-liberation",
    "name": "Lib\xE9ration",
    "homepage": "https://www.liberation.fr",
    "feeds": [
      {
        "url": "https://www.liberation.fr/arc/outboundfeeds/rss/",
        "pubkey": "461ba946bede05880d1042c1df7d8bbca6a09daabb02f2538258a820161626cf"
      }
    ]
  },
  {
    "id": "fr-rfi",
    "name": "RFI Fran\xE7ais",
    "homepage": "https://www.rfi.fr/fr/",
    "feeds": [
      {
        "url": "https://www.rfi.fr/fr/rss",
        "pubkey": "c59867460d924acf6b0b8dc5f410b6a911aa49e39d3250b9799dc7ab8a580ae2"
      }
    ]
  }
];

// sources/es.ts
var es_default2 = [
  {
    "id": "es-el-pais",
    "name": "EL PA\xCDS",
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
    "name": "Ol\xE9 \u2014 deportes",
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
    "name": "Agencia Cat\xF3lica de Noticias",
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
    "name": "Bolavip Argentina \u2014 deportes",
    "homepage": "https://bolavip.com/ar",
    "feeds": [
      {
        "url": "https://bolavip.com/ar/rss/feed",
        "pubkey": "efcd3ad6a4a1a53d66c7ebb8211dc3655ea045a80e43b88f719042a81a31991a"
      }
    ]
  }
];

// sources/ar.ts
var arabicSources = Object.freeze([
  {
    id: "ar-al-sharq",
    name: "Al-Sharq",
    homepage: "https://al-sharq.com",
    feeds: [{
      url: "https://m.al-sharq.com/rss/latestNews",
      pubkey: "581bc12e8b87020171b942d22b5310301c20997ba854f72c760b41bb249f83b7"
    }]
  },
  {
    id: "ar-cnn-arabic",
    name: "CNN Arabic",
    homepage: "https://arabic.cnn.com/",
    feeds: [{
      url: "https://arabic.cnn.com/api/v1/rss/rss.xml",
      pubkey: "f94b40ee732c54d3a3ac6e6c39410cb95c01b0ad31531c9226ab70f0e35bd561"
    }]
  }
]);
var ar_default2 = arabicSources;

// sources/zh.ts
var chineseSources = Object.freeze([
  {
    id: "zh-bbc-chinese",
    name: "BBC News \u4E2D\u6587",
    homepage: "https://www.bbc.com/zhongwen/trad",
    feeds: [{
      url: "https://feeds.bbci.co.uk/zhongwen/simp/rss.xml",
      pubkey: "10b859ea48b0203d95ca155b956aecaeed4fa7d1874273d85288be2609e22f74"
    }]
  },
  {
    id: "zh-voa-chinese",
    name: "\u7F8E\u56FD\u4E4B\u97F3\u4E2D\u6587\u7F51",
    homepage: "https://www.voachinese.com/",
    feeds: [{
      url: "https://www.voachinese.com/api/zm_yqebbyi",
      pubkey: "ddc3cdf3187c24c298057e55f9eecf249ddcfcd98613c4c92240b090d5cb014f"
    }]
  },
  {
    id: "zh-voa-cantonese",
    name: "\u7F8E\u56FD\u4E4B\u97F3\u7CA4\u8BED",
    homepage: "https://www.voacantonese.com/",
    feeds: [
      { url: "https://www.voacantonese.com/api/zrqtyeuuty", pubkey: "7f15397b229c5dd75498b5b400a46702fb09251960663b908f7ef33ba7ef6e65" },
      { url: "https://www.voacantonese.com/api/z_rt_erut_", pubkey: "5243d6039e5d1f92f8783a1508191eaff810db5d909089c554e06b37fc40a5bb" },
      { url: "https://www.voacantonese.com/api/zyrtyequty", pubkey: "6494cc02242875998b1a7d4f442e060075cb08a4afa79874893f36ce5d7c5b43" },
      { url: "https://www.voacantonese.com/api/zbrtmetut_", pubkey: "9b4ea6d1cea3bbf597a9eee16a0088a93672e18cd983d84dbace57f1a0fb1fd1" },
      { url: "https://www.voacantonese.com/api/zvrtveoutv", pubkey: "f40b3aa933bf05f18b15f2b3e25903503b5d2039b19078b6f069ec56355e27a2" }
    ]
  },
  {
    id: "zh-mingpao",
    name: "\u660E\u62A5",
    homepage: "https://news.mingpao.com/",
    feeds: [{
      url: "https://news.mingpao.com/rss/ins/s00005.xml",
      pubkey: "6983f2df5ee2497cb3f2d0547cdf7dbd780d0e19120f696d1f5e19c0aef793f9"
    }]
  },
  {
    id: "zh-china-news-service",
    name: "\u4E2D\u56FD\u65B0\u95FB\u7F51",
    homepage: "https://www.chinanews.com.cn/",
    feeds: [{
      url: "https://www.chinanews.com.cn/rss/world.xml",
      pubkey: "9fee0f04ee2e3aa1dbae66e0d2361bfe5d4d8296926ed6be639aa8c95f8f0ddd"
    }]
  },
  {
    id: "zh-china-digital-times",
    name: "\u4E2D\u56FD\u6570\u5B57\u65F6\u4EE3",
    homepage: "https://chinadigitaltimes.net/chinese/",
    feeds: [{
      url: "https://chinadigitaltimes.net/chinese/feed",
      pubkey: "86c02f1b134b3bcd39c68d649286c8e0910e020080fd19fe87809f2ad4c2174e"
    }]
  },
  {
    id: "zh-rfi",
    name: "\u6CD5\u56FD\u56FD\u9645\u5E7F\u64AD\u7535\u53F0",
    homepage: "https://www.rfi.fr/cn/",
    feeds: [{
      url: "https://www.rfi.fr/cn/rss",
      pubkey: "abb7971abec2300f0d258aec1dde9a2e857fa115483ad558f8897e45d626a111"
    }]
  },
  {
    id: "zh-kyodo",
    name: "\u5171\u540C\u7F51",
    homepage: "https://tchina.kyodonews.net/",
    feeds: [{
      url: "https://tchina.kyodonews.net/rss/news.xml",
      pubkey: "798514f862787d582db9c2e7f28db421154f175ffcc519ad7327f6a8631c4f1d"
    }]
  }
]);
var zh_default2 = chineseSources;

// sources/ru.ts
var russianSources = Object.freeze([
  {
    id: "ru-novaya-gazeta",
    name: "\u041D\u043E\u0432\u0430\u044F \u0433\u0430\u0437\u0435\u0442\u0430",
    homepage: "https://novayagazeta.ru",
    feeds: [{ url: "https://novayagazeta.ru/feed/rss", pubkey: "24f987722ee5b75bc04350a48ec505f2723b8456acfe20db2bb02196fddbd4fa" }]
  },
  {
    id: "ru-ria-novosti",
    name: "\u0420\u0418\u0410 \u041D\u043E\u0432\u043E\u0441\u0442\u0438",
    homepage: "https://ria.ru",
    feeds: [{ url: "https://ria.ru/export/rss2/archive/index.xml", pubkey: "cfef013a4a8cc320eb60d81ee5684608221e3101eecda62cebcf68acbe1daa39" }]
  },
  {
    id: "ru-vedomosti",
    name: "\u0412\u0435\u0434\u043E\u043C\u043E\u0441\u0442\u0438",
    homepage: "https://www.vedomosti.ru",
    feeds: [{ url: "https://www.vedomosti.ru/rss/news.xml", pubkey: "f0e8d99e36fad8ff9d11f2f277a4efbff29cf50eb2c34ff3a7e04717029bb0e0" }]
  },
  {
    id: "ru-tass",
    name: "\u0422\u0410\u0421\u0421",
    homepage: "https://tass.ru",
    feeds: [{ url: "https://tass.ru/rss/v2.xml", pubkey: "43e738e29cf99e05ee3861df4e904368747044b0e98153edb54d1dea6402a7be" }]
  },
  {
    id: "ru-interfax",
    name: "\u0418\u043D\u0442\u0435\u0440\u0444\u0430\u043A\u0441",
    homepage: "https://www.interfax.ru",
    feeds: [{ url: "https://www.interfax.ru/rss.asp", pubkey: "331146863daf49431309b7ab8b1eb9ae7abc9156add9120251c822e115a2592b" }]
  }
]);
var ru_default2 = russianSources;

// sources/nl.ts
var dutchSources = Object.freeze([
  {
    id: "nl-nos-nieuws",
    name: "NOS Nieuws",
    homepage: "https://nos.nl",
    feeds: [{ url: "https://feeds.nos.nl/nosnieuwsalgemeen", pubkey: "64c524cd15c49f3ce10b8244bbef586f387a48e5ba76d48e71eecde0fd00ef22" }]
  },
  {
    id: "nl-nu",
    name: "NU.nl",
    homepage: "https://www.nu.nl",
    feeds: [{ url: "https://www.nu.nl/rss", pubkey: "d5769fade6ad4dd01cdb5ca9f6836474baf1ebd3713b9263661062c4951e9da1" }]
  },
  {
    id: "nl-volkskrant",
    name: "de Volkskrant",
    homepage: "https://www.volkskrant.nl",
    feeds: [{ url: "https://www.volkskrant.nl/voorpagina/rss.xml", pubkey: "c094a68dd8a38a1c8cd6c6c3e8cb11a0d37d6d9125a3e253808f42cf255c1359" }]
  },
  {
    id: "nl-nos-voetbal",
    name: "NOS Voetbal",
    homepage: "https://nos.nl/voetbal",
    feeds: [{ url: "https://feeds.nos.nl/nosvoetbal", pubkey: "e43d62c227a3622400bd2325345614dd87070bfcb3f6d49bf61427a76b8566fb" }]
  },
  {
    id: "nl-voetbal-international-ajax",
    name: "Voetbal International (Ajax)",
    homepage: "https://www.vi.nl",
    feeds: [{ url: "https://www.vi.nl/feed/news.xml?tag=ajax", pubkey: "0be74b0dfd3c226e6c2f9076ce2c419a9e62d3ac228f499de2f4e04bac6650ce" }]
  },
  {
    id: "nl-ajax1",
    name: "Ajax1",
    homepage: "https://www.ajax1.nl",
    feeds: [{ url: "https://www.ajax1.nl/feed/news.rss", pubkey: "4761e9e11f305b7e1c8bf2871151d238f2128e5d59a6938be67a7af384e97755" }]
  }
]);
var nl_default2 = dutchSources;

// sources/de.ts
var germanSources = Object.freeze([
  {
    id: "de-dw",
    name: "Deutsche Welle",
    homepage: "https://www.dw.com/de/",
    feeds: [{ url: "https://rss.dw.com/atom/rss-de-all", pubkey: "e2a619c564c63c393c8810f7d46f3753c354499b7126f40a61b6d4df1744bcfb" }]
  },
  {
    id: "de-tagesschau",
    name: "tagesschau",
    homepage: "https://www.tagesschau.de",
    feeds: [{ url: "https://www.tagesschau.de/xml/rss2/", pubkey: "c6b6286f7df60c5f3d16300fb4faec90f4d91e175e0025206a905e17f290d3f3" }]
  },
  {
    id: "de-sueddeutsche-zeitung",
    name: "S\xFCddeutsche Zeitung",
    homepage: "https://www.sueddeutsche.de",
    feeds: [{ url: "https://rss.sueddeutsche.de/rss/Alles", pubkey: "3b53d7c142cf0ca909961432b30c5195a14b9d424ee97b401b584b26e04f1f23" }]
  },
  {
    id: "de-berliner-zeitung",
    name: "Berliner Zeitung",
    homepage: "https://www.berliner-zeitung.de",
    feeds: [{ url: "https://www.berliner-zeitung.de/feed.xml", pubkey: "52578b56008fb9a47104810402b74bc2a92b9c9cce01889c84cb5dd1fb177484" }]
  },
  {
    id: "de-rp-online",
    name: "RP ONLINE",
    homepage: "https://rp-online.de",
    feeds: [{ url: "https://rp-online.de/feed.rss", pubkey: "a5806aaac8559e8de88812e639ad037cfc8e9348956ac6512dc7e10d497c3f5e" }]
  },
  {
    id: "de-hessenschau-rhein-main",
    name: "hessenschau Rhein-Main",
    homepage: "https://www.hessenschau.de",
    feeds: [{ url: "https://www.hessenschau.de/rheinmain/index.rss", pubkey: "4212138cd2a0d789ee47140675a16969badf79fb8ac722a0e6dfe2c70802ba44" }]
  }
]);
var de_default2 = germanSources;

// edition-sources.ts
var EDITION_SOURCES = {
  "pt-BR": PORTUGUESE_SOURCES,
  "pt-PT": PORTUGUESE_SOURCES,
  fr: fr_default2,
  es: es_default2,
  ar: ar_default2,
  zh: zh_default2,
  ru: ru_default2,
  nl: nl_default2,
  de: de_default2
};
function sourcesForLocale(language) {
  return EDITION_SOURCES[localeForLanguage(language)] ?? [];
}

// published-feed.ts
import { applyContentPermissions, safeUrl, validateSnapshot } from "./news-model.js?v=7f66eafeaf0f8a37";

// swahili-publishers.ts
var collectedSwahiliPublishers = [
  { id: "sw-rfi", name: "RFI Kiswahili", homepage: "https://www.rfi.fr/sw/", url: "https://www.rfi.fr/sw/rss", articleHosts: ["www.rfi.fr"] },
  { id: "sw-habarileo", name: "HabariLeo", homepage: "https://habarileo.co.tz/", url: "https://habarileo.co.tz/feed/", articleHosts: ["habarileo.co.tz", "www.habarileo.co.tz"] },
  { id: "sw-bbc", name: "BBC News Swahili", homepage: "https://www.bbc.com/swahili", url: "https://feeds.bbci.co.uk/swahili/rss.xml", articleHosts: ["www.bbc.com", "www.bbc.co.uk"] },
  { id: "sw-voa", name: "VOA Swahili", homepage: "https://www.voaswahili.com/", url: "https://www.voaswahili.com/api/z-_ktl-vomx-tperr-r", articleHosts: ["www.voaswahili.com"] }
];
var SWAHILI_CONTENT_PERMISSIONS = Object.freeze(Object.fromEntries(
  collectedSwahiliPublishers.map((source) => [source.id, Object.freeze({ text: true, summaries: false, images: false })])
));

// published-feed.ts
function validateEditionFeed(input, locale2) {
  if (locale2 === "en-US") return applyContentPermissions(validateSnapshot(input));
  const feed = input;
  if (!feed || typeof feed.generatedAt !== "string" || !Number.isFinite(Date.parse(feed.generatedAt)) || !feed.sources || typeof feed.sources !== "object" || Array.isArray(feed.sources))
    throw new Error("Invalid edition collection");
  const allowed = new Set(locale2 === "sw" ? ["dw", ...collectedSwahiliPublishers.map((s) => s.id)] : [...sourcesForLocale(locale2), ...rssPublishersForLocale(locale2)].map((s) => s.id));
  for (const [id, entry] of Object.entries(feed.sources)) {
    if (!allowed.has(id) || !entry || !["success", "failure", "paused"].includes(entry.status) || !Number.isFinite(Date.parse(entry.attemptedAt)) || !Array.isArray(entry.stories) || entry.lastSuccessAt !== null && !Number.isFinite(Date.parse(entry.lastSuccessAt)) || entry.status === "success" && !entry.lastSuccessAt || entry.stories.length && !entry.lastSuccessAt)
      throw new Error("Invalid edition source");
    for (const story of entry.stories) {
      if (!story || typeof story.title !== "string" || !story.title.trim() || !safeUrl(story.url) || story.summary !== "" || story.image != null || story.publishedAt !== null && !Number.isFinite(Date.parse(story.publishedAt)))
        throw new Error("Invalid publisher headline");
    }
  }
  return feed;
}

// relay/illustration.ts
var text = (value) => typeof value === "string" && !!value.trim() && value.length <= 2e3;
function https(value, allowQuery = false) {
  if (typeof value !== "string") throw new Error("Invalid image URL");
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash || !allowQuery && url.search)
    throw new Error("Invalid image URL");
  return url;
}
function publicUrl(value) {
  const url = https(value, true), host = url.hostname.replace(/\.$/, "");
  if (!host.includes(".") || /[\[\]:]/.test(host) || /^\d+(?:\.\d+)*$/.test(host) || /\.(?:local|localhost|internal|test|invalid|lan|home)$/.test(host)) throw new Error("Invalid public image URL");
  return url;
}
function readIllustration(data) {
  if (data.version !== 1) throw new Error("Invalid image metadata version");
  for (const field of ["title", "alt", "creator", "attribution", "license"]) if (!text(data[field])) throw new Error("Missing image attribution");
  const external = data.source === "openverse" || data.source === "eu";
  const image = external ? publicUrl(data.url) : https(data.url), page = external ? publicUrl(data.filePage) : https(data.filePage), license = https(data.licenseUrl);
  if (!external) {
    if (data.source !== void 0 || !["upload.wikimedia.org", "thumb.wikimedia.org"].includes(image.hostname) || !image.pathname.startsWith("/wikipedia/commons/") || page.hostname !== "commons.wikimedia.org" || !page.pathname.startsWith("/wiki/File:")) throw new Error("Not a Commons image");
  } else {
    if (!text(data.sourceName)) throw new Error("Missing image source");
    const catalog = https(data.sourceUrl);
    if (data.source === "openverse" && (catalog.hostname !== "api.openverse.org" || !/^\/v1\/images\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/$/.test(catalog.pathname))) throw new Error("Invalid Openverse provenance");
    if (data.source === "eu" && (catalog.hostname !== "audiovisual.ec.europa.eu" || !/^\/en\/(?:media\/)?photo\/P-\d+(?:~2F|%2F)\d+-\d+$/i.test(catalog.pathname) || page.href !== catalog.href || image.hostname !== "ec.europa.eu" || !image.pathname.startsWith("/avservices/repository/photo/") || data.license !== "CC-BY-4.0")) throw new Error("Invalid EU photo provenance");
  }
  const cc = /^(CC-BY|CC-BY-SA)-(1\.0|2\.0|2\.5|3\.0|4\.0)$/.exec(String(data.license));
  const licensePath = cc ? `/licenses/${cc[1] === "CC-BY" ? "by" : "by-sa"}/${cc[2]}/` : data.license === "CC0-1.0" ? "/publicdomain/zero/1.0/" : data.license === "PDM-1.0" ? "/publicdomain/mark/1.0/" : null;
  if (license.hostname !== "creativecommons.org" || !licensePath || license.pathname !== licensePath) throw new Error("Unsupported image license");
  return {
    version: 1,
    url: image.href,
    filePage: page.href,
    title: data.title,
    alt: data.alt,
    creator: data.creator,
    attribution: data.attribution,
    license: data.license,
    licenseUrl: license.href,
    ...external ? { source: data.source, sourceName: data.sourceName, sourceUrl: data.sourceUrl } : {}
  };
}
function readCommonsImage(data) {
  if (data.source !== void 0) throw new Error("Not a Commons image");
  return readIllustration(data);
}

// relay/plain-browser.ts
function plain(value) {
  if (typeof value !== "string") return "";
  const text2 = new DOMParser().parseFromString(value, "text/html").body.textContent;
  return (text2 || "").replace(/\s+/g, " ").trim().slice(0, 2e3);
}

// relay/commons.ts
var places = {
  Saudi: "Saudi Arabia",
  British: "United Kingdom",
  French: "France",
  German: "Germany",
  American: "United States",
  Chinese: "China",
  Indian: "India",
  Pakistani: "Pakistan",
  Russian: "Russia",
  Ukrainian: "Ukraine",
  Iranian: "Iran",
  Israeli: "Israel",
  Palestinian: "Palestine"
};
function commonsSubject(title) {
  const geographicContext = /\b(?:[Pp]eople|[Rr]esidents|[Rr]efugees|[Mm]igrants|[Ff]amilies|[Cc]hildren|[Cc]ivilians|[Vv]illagers|[Ff]armers|[Ww]orkers|[Ss]tudents|[Vv]oters|[Jj]udges|[Pp]rosecutors|[Ll]awmakers|\p{Lu}[\p{L}\p{M}'’.-]*(?:ians|ans|ese))\s+in\s+(\p{Lu}[\p{L}\p{M}'’.-]*(?:\s+(?:de|del|der|van|von|le)?\s*\p{Lu}[\p{L}\p{M}'’.-]+)*)/u.exec(title);
  if (geographicContext?.[1]) {
    const place = geographicContext[1].split(/\s+(?:Suggest|Suggests|Says|Say|Calls|Call|Warns|Warn|Faces|Face|Move|Moves|Could|Would|Will|Should|Propose|Proposes|Drop|Drops|Cut|Cuts|Flee|Fleeing)\b/)[0];
    return place.trim().slice(0, 200);
  }
  const subjectText = title.replace(/['’]s\b/gu, ", ");
  const names = [...subjectText.matchAll(/\p{Lu}[\p{L}\p{M}'’.-]*(?:\s+(?:(?:de|del|der|van|von|le)\s+)*\p{Lu}[\p{L}\p{M}'’.-]*)*/gu)].map((match) => ({
    name: match[0].replace(/^(?:Ex-|Former\s+)/, "").split(/\s+(?:Can|Prompt|Prompts|Suggest|Suggests|Says|Say|Hits|Warns|Faces|Under|Over|Will|Would|Could|May|Must|As|Has|Have|Is|Are|Was|Were|Sparks|Questions)\b/)[0],
    index: match.index
  }));
  const ignored = /^(?:A|An|The|At|By|For|From|In|Into|Of|On|Onto|To|With|As|After|Before|Across|Against|Among|Around|Through|During|Despite|Following|While|When|Where|Why|How|What|Who|Which|Whose|Is|Are|Was|Were|Be|Been|Being|Do|Does|Did|Have|Has|Had|Can|Could|May|Might|Must|Shall|Should|Will|Would|And|But|Or|Nor|So|Yet|If|Then|Than|This|That|These|Those|My|Your|His|Her|Its|Our|Their|Latest|Live|Breaking|Opinion|Analysis|Watch|Photos|Praise|Failings|Failure|Failures|Talks|Deaths|Death|Flooding|Says|Say|More|Why)$/i;
  const candidates = names.map(({ name, index }) => {
    const words = name.split(/\s+/);
    const start = words.findIndex((word) => !ignored.test(word));
    const candidate = start < 0 ? "" : words.slice(start).join(" ");
    const clean = candidate === "New" ? "" : candidate;
    const prefix = subjectText.slice(0, index).trimEnd();
    return { candidate: clean, contextualPhrase: !!clean && clean.includes(" ") && /\p{Ll}$/u.test(prefix) };
  }).filter((item) => item.candidate);
  const first = candidates[0]?.candidate;
  const leadingSubject = first && title.startsWith(first) && /^ (?:Can|Could|Will|Would|Must|May)\b/.test(title.slice(first.length)) ? first : void 0;
  const subject = leadingSubject || candidates.find((item) => item.contextualPhrase)?.candidate || first;
  return (places[subject || ""] || subject || title).trim().slice(0, 200);
}
function namedSubjects(headline) {
  const namePattern = /(?<![\p{L}\p{M}])\p{Lu}[\p{L}\p{M}'’.-]+(?:\s+(?:(?:de|del|des|du|der|van|von|le)\s+)*\p{Lu}[\p{L}\p{M}'’.-]+)*/gu;
  const names = [...new Set(Array.from(headline.matchAll(namePattern), ([name]) => name.replace(/[.'’-]+$/, "")))];
  const phrases = names.filter((name) => name.includes(" "));
  const singleNames = names.filter((name) => !name.includes(" ") && name.length >= 4);
  return [...phrases, ...singleNames].slice(0, 5);
}
function headlineMentionsSubject(headline, title) {
  const phrase = (value) => value.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  const subject = phrase(title);
  const text2 = phrase(headline);
  if (subject === "eu") return /(?:^| )eu(?: |$)|(?:^| )european union(?: |$)/u.test(text2);
  return subject.length >= 2 && (/\p{Script=Han}/u.test(subject) ? text2.includes(subject) : ` ${text2} `.includes(` ${subject} `));
}
function pageTitleMatchesSubject(query, title) {
  const phrase = (value) => value.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  const subject = phrase(query), page = phrase(title), words = new Set(page.split(" "));
  if (subject === "eu") return words.has("eu") || /\beuropean (?:union|commission|parliament)\b/u.test(page);
  const terms = subject.split(" ").filter(Boolean);
  return terms.length > 0 && terms.every((term) => words.has(term));
}
async function wikipediaPages(wiki, params, request, timeout = 8e3) {
  wiki.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    prop: "pageimages|images",
    piprop: "name",
    pilicense: "free",
    imlimit: "100",
    ...params
  }).toString();
  const response = await request(wiki, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(timeout) });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.query?.pages ?? []).filter((page) => typeof page.title === "string" && page.title.length > 0);
}
function representativeFiles(pages) {
  return [...new Set(pages.flatMap((page) => {
    const subject = page.title.toLowerCase();
    const maps = (page.images || []).map((image) => image.title || "").filter((title) => title.toLowerCase().includes(subject) && /map|orthographic|location/i.test(title));
    return [...page.pageimage ? [`File:${page.pageimage}`] : [], ...maps];
  }))].slice(0, 4);
}
async function representativeImages(query, request, language) {
  try {
    const localized = language !== "en";
    const wiki = new URL("https://en.wikipedia.org/w/api.php");
    if (/^[a-z]{2,3}$/.test(language)) wiki.hostname = `${language}.wikipedia.org`;
    const subjects = localized ? namedSubjects(query) : [];
    let titles = [];
    if (subjects.length) {
      const pages = await wikipediaPages(wiki, { titles: subjects.join("|"), redirects: "1" }, request, 2500).catch(() => []);
      const ordered = subjects.flatMap((subject) => pages.filter((page) => page.title.toLowerCase() === subject.toLowerCase()));
      titles = representativeFiles(ordered);
    }
    if (!titles.length) {
      const pages = await wikipediaPages(wiki, { generator: "search", gsrnamespace: "0", gsrsearch: query, gsrlimit: "5" }, request);
      const matches = localized ? pages.filter((page) => headlineMentionsSubject(query, page.title)) : pages.filter((page) => pageTitleMatchesSubject(query, page.title));
      titles = representativeFiles(matches);
    }
    if (!titles.length) return [];
    const commons = new URL("https://commons.wikimedia.org/w/api.php");
    commons.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      origin: "*",
      titles: titles.join("|"),
      prop: "imageinfo",
      iiprop: "url|extmetadata|mime",
      iiurlwidth: "320"
    }).toString();
    const files = await request(commons, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(8e3) });
    if (!files.ok) return [];
    const result = await files.json();
    for (const image of result.query?.pages || []) image.index = titles.findIndex((title) => title.replaceAll("_", " ") === image.title);
    return readImages(result, true);
  } catch {
    return [];
  }
}
async function searchCommons(query, request = fetch, suggest = false, language = "en", onRepresentative) {
  if (!query.trim()) throw new Error("Enter a person, place or subject to search for.");
  const preferred = suggest ? representativeImages(query.trim().slice(0, 200), request, language).then((images2) => {
    if (images2.length) onRepresentative?.(images2);
    return images2;
  }) : Promise.resolve([]);
  const alternatives = searchCommonsFiles(query, request, suggest).catch(async (error) => {
    if (!(await preferred).length) throw error;
    return [];
  });
  const [representatives, matches] = await Promise.all([preferred, alternatives]);
  const images = [...representatives, ...matches];
  return images.filter((image, index) => images.findIndex((other) => other.filePage === image.filePage) === index).slice(0, 5);
}
async function searchCommonsFiles(query, request, suggest) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: "10",
    gsrsearch: `${query.trim().slice(0, 200)} filetype:bitmap`,
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime",
    iiurlwidth: "320"
  }).toString();
  const response = await request(url, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(12e3) });
  if (!response.ok) throw new Error("Commons search is unavailable. Please retry.");
  const data = await response.json();
  if (data.error) throw new Error("Commons search is unavailable. Please retry.");
  const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const words = normalize(query).split(" ");
  return readImages(data, suggest).filter((image) => !suggest || words.every((word) => normalize(`${image.title} ${decodeURIComponent(new URL(image.filePage).pathname)}`).split(" ").includes(word)));
}
function clearArtist(creator) {
  const normalized = creator.toLowerCase().replace(/[()[\],.;:]+/g, " ").replace(/\s+/g, " ").trim();
  return !!normalized && !/^(?:unknown(?: (?:author|artist|creator|photographer))?|(?:author|artist|creator|photographer) unknown|not (?:available|known|provided|specified)|n\/?a|unspecified|no (?:author|artist|creator|photographer))$/.test(normalized);
}
function readImages(data, requireClearArtist = false) {
  if (data.error) return [];
  const results = [];
  for (const page of [...data.query?.pages || []].sort((a, b) => (a.index || 0) - (b.index || 0))) {
    const info = page.imageinfo?.[0], meta = info?.extmetadata;
    const rasterThumbnail = info?.mime === "image/svg+xml" && /\.png(?:\?|$)/.test(info.thumburl || "");
    if (!info || !meta || !/^image\/(jpeg|png|webp)$/.test(info.mime || "") && !rasterThumbnail || plain(meta.Restrictions?.value)) continue;
    const publicDomain = plain(meta.License?.value) === "pd" && plain(meta.Copyrighted?.value).toLowerCase() === "false" && plain(meta.UsageTerms?.value).toLowerCase() === "public domain";
    const licenseUrl = (plain(meta.LicenseUrl?.value) || (publicDomain ? "https://creativecommons.org/publicdomain/mark/1.0/" : "")).replace(/^http:/, "https:").replace(/\/deed\.[a-z-]+$/, "/").replace(/\/?$/, "/");
    const license = /^https:\/\/creativecommons\.org\/licenses\/(by|by-sa)\/(1\.0|2\.0|2\.5|3\.0|4\.0)\/$/.exec(licenseUrl);
    const identifier = license ? `CC-${license[1].toUpperCase()}-${license[2]}` : licenseUrl === "https://creativecommons.org/publicdomain/zero/1.0/" ? "CC0-1.0" : licenseUrl === "https://creativecommons.org/publicdomain/mark/1.0/" ? "PDM-1.0" : "";
    try {
      const title = plain(meta.ObjectName?.value) || (page.title || "").replace(/^File:/, "");
      const creator = plain(meta.Artist?.value);
      if (requireClearArtist && !clearArtist(creator)) continue;
      const imageUrl = new URL(info.thumburl || info.url || "");
      imageUrl.search = "";
      imageUrl.hash = "";
      results.push(readCommonsImage({
        version: 1,
        url: imageUrl.href,
        filePage: info.descriptionurl,
        title,
        alt: plain(meta.ImageDescription?.value) || title,
        creator,
        attribution: plain(meta.Attribution?.value) || plain(meta.Credit?.value) || creator,
        license: identifier,
        licenseUrl
      }));
    } catch {
    }
    if (results.length >= 5) break;
  }
  return results;
}

// relay/open-images.ts
var sources = { commons: "Wikimedia Commons", openverse: "Openverse", flickr: "Flickr via Openverse", eu: "EU audiovisual library", wellcome: "Wellcome Collection via Openverse", smithsonian: "Smithsonian via Openverse", europeana: "Europeana via Openverse" };
var euEndpoint = "https://gfdwwnbuul.execute-api.eu-west-1.amazonaws.com/avsportal/avsportal";
var searchUnavailable = "Search is unavailable. Please retry.";
function matchesSubject(query, ...values) {
  const fold = (value) => value.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "");
  const terms = fold(query).match(/[\p{L}\p{N}]+/gu) || [];
  const text2 = fold(values.join(" ")).replace(/[^\p{L}\p{N}]+/gu, " ");
  if (!terms.length) return false;
  if (terms.length === 1 && terms[0] === "eu") return /\beu\b|\beuropean (?:union|commission|parliament)\b/u.test(text2);
  const words = new Set(text2.split(/\s+/));
  return terms.every((term) => words.has(term));
}
async function json(url, request, timeout = 12e3) {
  const response = await request(url, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(timeout) }).catch(() => {
    throw new Error(searchUnavailable);
  });
  if (!response.ok) throw new Error(response.status === 429 ? "Search limit reached. Please retry later." : searchUnavailable);
  return response.json().catch(() => {
    throw new Error(searchUnavailable);
  });
}
async function searchOpenverse(query, request = fetch, provider = false, relevantOnly = false) {
  const url = new URL("https://api.openverse.org/v1/images/");
  let filter = provider === true ? "flickr" : provider === "wellcome" ? "wellcome_collection" : provider === "europeana" ? "europeana" : "";
  if (provider === "smithsonian") {
    const stats = await json(new URL("https://api.openverse.org/v1/images/stats/"), request);
    if (!Array.isArray(stats)) throw new Error("Invalid provider response.");
    filter = stats.map((item) => item.source_name || "").filter((name) => /^smithsonian_[a-z_]+$/.test(name)).join(",");
    if (!filter) throw new Error("Smithsonian search is unavailable.");
  }
  url.search = new URLSearchParams({
    q: query.trim().slice(0, 200),
    license: "by,by-sa,cc0,pdm",
    page_size: "10",
    mature: "false",
    ...filter ? { source: filter } : { excluded_source: "wikimedia" }
  }).toString();
  const data = await json(url, request, 25e3);
  if (!Array.isArray(data.results)) throw new Error("Invalid image search response.");
  const images = [];
  for (const item of data.results) {
    if (item.mature || !plain(item.source) || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(item.id || "") || item.source === "wikimedia" || filter && !filter.split(",").includes(item.source) || relevantOnly && !matchesSubject(query, plain(item.title))) continue;
    const license = item.license === "cc0" ? "CC0-1.0" : item.license === "pdm" ? "PDM-1.0" : ["by", "by-sa"].includes(item.license || "") ? `CC-${item.license.toUpperCase()}-${item.license_version}` : "";
    try {
      images.push(readIllustration({
        version: 1,
        source: "openverse",
        sourceName: `${item.source?.startsWith("smithsonian_") ? "Smithsonian" : item.source === "wellcome_collection" ? "Wellcome Collection" : item.source === "europeana" ? "Europeana" : plain(item.source)} via Openverse`,
        sourceUrl: `https://api.openverse.org/v1/images/${item.id}/`,
        url: item.url,
        filePage: item.foreign_landing_url,
        title: plain(item.title),
        alt: plain(item.title),
        creator: plain(item.creator),
        attribution: plain(item.attribution),
        license,
        licenseUrl: item.license_url
      }));
    } catch {
    }
    if (images.length >= 5) break;
  }
  return images;
}
async function searchEuPhotos(query, request = fetch, relevantOnly = false) {
  const url = new URL(euEndpoint);
  url.search = new URLSearchParams({
    kwgg: query.trim().slice(0, 200),
    type: "PHOTO",
    hasMedia: "1",
    wt: "json",
    index: "1",
    pagesize: "10",
    fl: "ref,type,titles_json,summary_json,copyright_json,cc_by_json,cooperator_json,media_json"
  }).toString();
  const data = await json(url, request);
  if (data.responseHeader?.status === 0 && typeof data.responseHeader.QTime === "number" && Object.keys(data).every((key) => key === "responseHeader")) return [];
  if (!Array.isArray(data.response?.docs)) throw new Error("Invalid EU photo search response.");
  const images = [];
  for (const item of data.response.docs) {
    if (relevantOnly && !matchesSubject(query, plain(item.titles_json?.EN), plain(item.summary_json?.EN))) continue;
    const holders = item.copyright_json?.holders?.EN, terms = item.cc_by_json;
    if (item.type !== "PHOTO" || !/^P-\d+\/\d+-\d+$/.test(item.ref || "") || !holders?.length || !holders.every((holder) => ["European Union", "European Commission", "Commission of the European Communities"].includes(holder)) || !terms?.length || terms.some((term) => term.cc_by !== "0" || Object.keys(term.titles || {}).length || Object.keys(term.links || {}).length)) continue;
    const path = item.media_json?.LOW?.PATH || item.media_json?.MED?.PATH;
    if (!path || !/^\/\d+\/\d+\/\d+\/[\w-]+\.jpg$/.test(path) || !/^\d{4}$/.test(item.copyright_json?.year || "")) continue;
    const creator = item.cooperator_json?.PHOTOGRAPHER?.EN?.coop?.map(plain).filter(Boolean).join(", ");
    if (!creator) continue;
    const page = `https://audiovisual.ec.europa.eu/en/photo/${item.ref.replace("/", "~2F")}`;
    const agencies = item.cooperator_json?.AGENCY?.EN?.coop?.map(plain).filter(Boolean).join(", ");
    try {
      images.push(readIllustration({
        version: 1,
        source: "eu",
        sourceName: "European Commission audiovisual library",
        sourceUrl: page,
        filePage: page,
        url: `https://ec.europa.eu/avservices/repository/photo${path}`,
        title: plain(item.titles_json?.EN),
        alt: plain(item.summary_json?.EN) || plain(item.titles_json?.EN),
        creator,
        attribution: `\xA9 European Union, ${item.copyright_json.year}${agencies ? ` \xB7 ${agencies}` : ""}. Thumbnail display.`,
        license: "CC-BY-4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
      }));
    } catch {
    }
    if (images.length >= 5) break;
  }
  return images;
}
var cache = /* @__PURE__ */ new Map();
async function searchImages(query, source = "all", suggest = false, request = fetch, onProgress, language = "en") {
  if (!query.trim()) throw new Error("Enter a person, place or subject to search for.");
  const issues = [];
  const completed = [];
  const snapshot2 = () => {
    const images = [];
    for (const image of completed.flat()) {
      if (!images.some((other) => other.filePage === image.filePage || other.url === image.url)) images.push(image);
    }
    return { images: images.slice(0, 30), issues: [...issues] };
  };
  const run = async (id) => {
    const key = JSON.stringify([id, query.trim(), suggest, language]), cached = cache.get(key);
    if (request === fetch && cached && cached.until > Date.now()) return cached.images;
    try {
      const images = id === "commons" ? await searchCommons(query, request, suggest, language, (images2) => onProgress?.({ images: images2, issues: [...issues] })) : id === "eu" ? await searchEuPhotos(query, request, suggest) : await searchOpenverse(query, request, id === "flickr" ? true : ["wellcome", "smithsonian", "europeana"].includes(id) ? id : false, suggest);
      if (request === fetch) {
        if (cache.size >= 200) cache.delete(cache.keys().next().value);
        cache.set(key, { until: Date.now() + 10 * 60 * 1e3, images });
      }
      return images;
    } catch (error) {
      issues.push(`${sources[id]}: ${error instanceof Error ? error.message : searchUnavailable}`);
      return [];
    }
  };
  const load2 = async (id) => {
    completed.push(await run(id));
    onProgress?.(snapshot2());
  };
  if (source !== "all") {
    await load2(source);
    return snapshot2();
  }
  if (suggest) {
    await load2("commons");
    if (snapshot2().images.length) return snapshot2();
  }
  await Promise.all((suggest ? ["openverse", "eu"] : ["commons", "openverse", "eu", "wellcome", "smithsonian", "europeana"]).map(load2));
  return snapshot2();
}

// news-model.ts
var SOURCES = Object.freeze([
  { id: "bbc", homepage: "https://www.bbc.com/news", linkLabel: "BBC News", name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { id: "nyt", homepage: "https://www.nytimes.com/section/world", linkLabel: "The New York Times", name: "NYT World", mayRequireSubscription: true, url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
  { id: "aljazeera", homepage: "https://www.aljazeera.com/", linkLabel: "Al Jazeera", name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { id: "dw", homepage: "https://www.dw.com/", linkLabel: "DW", name: "DW", url: "https://rss.dw.com/rdf/rss-en-all" },
  { id: "cna", homepage: "https://www.channelnewsasia.com/world", linkLabel: "CNA", name: "CNA", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311" },
  { id: "stringer", homepage: "https://stringerjournalism.org/courageous-stories", linkLabel: "Stringer", name: "Stringer", url: "https://stringerjournalism.org/courageous-stories" }
]);
var ARTICLE_IMAGE_HOSTS = Object.freeze({
  bbc: ["www.bbc.com", "www.bbc.co.uk"],
  nyt: ["www.nytimes.com"],
  aljazeera: ["www.aljazeera.com"],
  dw: ["www.dw.com"]
});
var CONTENT_PERMISSIONS = Object.freeze(Object.fromEntries(SOURCES.map((source) => [
  source.id,
  Object.freeze({ text: true, summaries: source.id === "stringer", images: source.id === "stringer" })
])));
function permittedStories(sourceId, stories, permissions = CONTENT_PERMISSIONS) {
  const permission = permissions[sourceId];
  if (permission?.text !== true) return [];
  return stories.map((story) => ({
    ...story.noteId && /^[0-9a-f]{64}$/.test(story.noteId) ? { noteId: story.noteId } : {},
    ...story.clusterId && /^[0-9a-f]{64}$/.test(story.clusterId) ? { clusterId: story.clusterId } : {},
    title: story.title,
    url: story.url,
    publishedAt: story.publishedAt,
    summary: permission.summaries === true ? story.summary : "",
    ...sourceId === "stringer" ? { credits: story.credits, publicationDate: story.publicationDate ?? null, publicationSource: story.publicationSource ?? null } : {},
    headlineOnly: sourceId !== "stringer" && permission.summaries !== true,
    image: permission.images === true ? story.image ?? null : null
  }));
}
var STALE_MS = 2 * 60 * 60 * 1e3;
var CDN_SNAPSHOT_MAX_AGE_MS = 6 * 60 * 60 * 1e3;
var LOCALIZED_SNAPSHOT_MAX_AGE_MS = 8 * 60 * 60 * 1e3;
function safeUrl2(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

// sources/sw.ts
var swahiliPublisher = {
  id: "dw",
  name: "DW Kiswahili",
  homepage: "https://www.dw.com/sw",
  url: "https://rss.dw.com/atom/rss-kis-all"
};
async function refreshSwahiliSource(previous) {
  const attemptedAt = (/* @__PURE__ */ new Date()).toISOString();
  try {
    const response = await fetch(swahiliPublisher.url, {
      cache: "no-cache",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15e3)
    });
    if (!response.ok) throw new Error("Publisher feed unavailable");
    const xml = new DOMParser().parseFromString(await readResponseText(response), "application/xml");
    const feed = xml.documentElement;
    if (xml.querySelector("parsererror") || feed.namespaceURI !== "http://www.w3.org/2005/Atom" || feed.localName !== "feed" || feed.getAttribute("xml:lang") !== "sw")
      throw new Error("Expected a Kiswahili Atom feed");
    const stories = [];
    for (const entry of feed.querySelectorAll(":scope > entry")) {
      const title = entry.querySelector(":scope > title")?.textContent?.trim();
      const url = safeUrl2(entry.querySelector(':scope > link[rel="alternate"][hreflang="sw"]')?.getAttribute("href"));
      if (!title || !url?.startsWith("https://www.dw.com/sw/")) continue;
      const published = entry.querySelector(":scope > published")?.textContent ?? "";
      const timestamp = Date.parse(published);
      stories.push({ title, url, publishedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null, summary: "", image: null });
    }
    return { stories: permittedStories(swahiliPublisher.id, stories), attemptedAt, lastSuccessAt: attemptedAt, status: "success", error: null };
  } catch {
    return { ...previous, attemptedAt, status: "failure", error: "Publisher feed unavailable" };
  }
}

// english-atomstr.ts
import { articleLink, NEWSWIRE_LIMIT, urlIdentity } from "./news-model.js?v=7f66eafeaf0f8a37";
var ENGLISH_ATOMSTR_SOURCES = [
  { id: "aljazeera", name: "Al Jazeera", feeds: [{
    url: "https://www.aljazeera.com/xml/rss/all.xml",
    pubkey: "da135401b0d0ecee2c78c6c74244328ce271faf57ec202b1d21d5e9885646170"
  }] },
  { id: "dw", name: "DW", feeds: [{
    url: "https://rss.dw.com/rdf/rss-en-all",
    pubkey: "4b639d18916a8f4e15f50f8d01a81ab39ffbfded36d4a2a664d04fbba7b15079"
  }] }
];
var maxAge = 36 * 60 * 60 * 1e3;
function fallbackArticleIdentity(value) {
  const url = new URL(articleLink(value));
  const dwArticle = /^(?:www\.)?dw\.com$/.test(url.hostname) && url.pathname.match(/\/a-(\d+)\/?$/);
  return dwArticle ? `dw:${dwArticle[1]}` : urlIdentity(url.href);
}
function withEnglishAtomstrFallback(displayed, live, embedded, now = Date.now()) {
  const sources2 = { ...displayed };
  for (const { id } of ENGLISH_ATOMSTR_SOURCES) {
    const cached = embedded[id];
    const collected = Date.parse(cached?.lastSuccessAt ?? "");
    if (!cached || !(collected >= now - maxAge && collected <= now)) continue;
    const primary = live[id];
    if (primary?.status === "paused" || primary?.status === "loading") continue;
    const previous = displayed[id]?.stories ?? [];
    const missing = primary?.status === "success" ? primary.unavailable ?? 0 : NEWSWIRE_LIMIT;
    const limit = Math.min(missing, NEWSWIRE_LIMIT - previous.length);
    if (limit <= 0) continue;
    const known = new Set(previous.map((story) => fallbackArticleIdentity(story.url)));
    const additions = [];
    for (const story of cached.stories) {
      const time = Date.parse(story.publishedAt ?? "");
      if (!(time >= now - maxAge && time <= now)) continue;
      const identity = fallbackArticleIdentity(story.url);
      if (known.has(identity)) continue;
      known.add(identity);
      additions.push(story);
      if (additions.length >= limit) break;
    }
    if (!additions.length) continue;
    sources2[id] = {
      ...displayed[id] ?? { status: "failure", error: "Primary feed unavailable", attemptedAt: new Date(now).toISOString(), lastSuccessAt: null },
      stories: [...previous, ...additions]
    };
  }
  return sources2;
}

// app.ts
import { SOURCES as SOURCES2, CONTENT_PERMISSIONS as CONTENT_PERMISSIONS2, STALE_MS as STALE_MS2, CDN_SNAPSHOT_MAX_AGE_MS as CDN_SNAPSHOT_MAX_AGE_MS2, LOCALIZED_SNAPSHOT_MAX_AGE_MS as LOCALIZED_SNAPSHOT_MAX_AGE_MS2, applyContentPermissions as applyContentPermissions2, safeUrl as safeUrl3, safeImageUrl, articleLink as articleLink2, validateSnapshot as validateSnapshot2, worldStories, formatLocalDateTime, formatPublicationDate } from "./news-model.js?v=7f66eafeaf0f8a37";
import relayConfig from "./relay-config.js?v=7f66eafeaf0f8a37";
import { STRINGER_MEDIA } from "./stringer-media.js?v=7f66eafeaf0f8a37";

// public-assets.ts
var PUBLIC_MODULES = ["app", "news-model", "relay-config", "stringer-media", "response", "publications"];
var PUBLIC_IMAGES = ["stringer-logo.png", "nostr-banner.png", "favicon-16.png", "favicon-32.png", "favicon-192.png", "favicon-180.png"];
var PUBLIC_FEEDS = EDITIONS.map(({ path }) => path ? `${path}/headlines.json` : "data/news.json");
var PUBLIC_ASSETS = /* @__PURE__ */ new Set([
  ...PUBLIC_FEEDS,
  ...PUBLIC_MODULES.map((name) => `${name}.js`),
  "relay-reader.js",
  "atomstr-reader.js",
  "style.css",
  ...PUBLIC_IMAGES.map((name) => `assets/${name}`)
]);
function isHeadlineThumbnail(path) {
  return /^assets\/headline-thumbnails\/[0-9a-f]{64}\.webp$/.test(path);
}

// app.ts
function requiredElement(selector) {
  const node = document.querySelector(selector);
  if (!node) throw new Error(`Missing reader element: ${selector}`);
  return node;
}
var locale = localeForLanguage(document.documentElement.lang);
var mirrorSources = sourcesForLocale(locale);
var swahiliEdition = locale === "sw";
var localizedEdition = swahiliEdition || mirrorSources.length > 0;
function readEmbeddedAtomstr() {
  try {
    return JSON.parse(document.getElementById("atomstr-headlines")?.textContent || "{}") ?? {};
  } catch {
    return {};
  }
}
var embeddedAtomstr = readEmbeddedAtomstr();
var t = translator(locale);
var previewBuild = document.querySelector('meta[name="preview-commit"]') && document.querySelector("#reader-build time[datetime]");
var previewTime = Date.parse(previewBuild?.dateTime ?? "");
var previewCollectionTime = Object.values(embeddedAtomstr).reduce((latest, entry) => Math.max(latest, Date.parse(String(entry?.lastSuccessAt)) || 0), previewTime);
function snapshotReferenceTime() {
  return Number.isFinite(previewTime) ? previewCollectionTime : Date.now();
}
if (Number.isFinite(previewTime)) {
  requiredElement("#page-title").after(element("p", t("Preview \xB7 {date}", {
    date: formatLocalDateTime(new Date(previewTime), locale)
  }), "build-info"));
}
var menuToggle = requiredElement(".header-menu-toggle");
var headerMenu = requiredElement("#header-menu");
function setHeaderMenu(open) {
  headerMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", t(open ? "Close menu" : "Open menu"));
}
menuToggle.addEventListener("click", () => setHeaderMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setHeaderMenu(false);
    menuToggle.focus();
  }
});
matchMedia("(max-width: 920px)").addEventListener("change", () => setHeaderMenu(false));
var feedback = requiredElement("#refresh-status");
var publisherSources = swahiliEdition ? [swahiliPublisher, ...collectedSwahiliPublishers] : localizedEdition ? [...mirrorSources, ...relayConfig.publishedReader ? rssPublishersForLocale(locale) : []] : SOURCES2.filter((source) => source.id !== "stringer");
var sourcePreferenceKey = `stringer-disabled-sources-${locale.startsWith("pt-") ? "pt" : locale}-v1`;
var disabledSources = /* @__PURE__ */ new Set();
try {
  const saved = localizedEdition ? JSON.parse(localStorage.getItem(sourcePreferenceKey) || "[]") : [];
  if (Array.isArray(saved) && saved.every((id) => typeof id === "string")) {
    disabledSources = new Set(saved.filter((id) => publisherSources.some((source) => source.id === id)));
  }
} catch {
}
var selectedSources = () => publisherSources.filter((source) => !disabledSources.has(source.id)).map((source) => source.id);
var sourceOptions = document.querySelector("#source-options");
for (const source of localizedEdition ? publisherSources : []) {
  const label = element("label");
  const checkbox = element("input");
  checkbox.type = "checkbox";
  checkbox.value = source.id;
  checkbox.checked = !disabledSources.has(source.id);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) disabledSources.delete(source.id);
    else disabledSources.add(source.id);
    updateSourcePreferences();
  });
  label.append(checkbox, document.createTextNode(source.name));
  sourceOptions?.append(label);
}
function enableAllSources() {
  disabledSources.clear();
  updateSourcePreferences();
}
document.querySelector("#enable-all-sources")?.addEventListener("click", enableAllSources);
function updateSourcePreferences() {
  try {
    localStorage.setItem(sourcePreferenceKey, JSON.stringify([...disabledSources]));
  } catch {
  }
  updateSourceControls();
  if (snapshot) renderWorld();
}
function updateSourceControls() {
  if (!localizedEdition) return;
  requiredElement("#source-count").textContent = t("{enabled} of {total} enabled", { enabled: selectedSources().length, total: publisherSources.length });
  for (const checkbox of sourceOptions?.querySelectorAll("input") || []) checkbox.checked = !disabledSources.has(checkbox.value);
  requiredElement("#enable-all-sources").disabled = disabledSources.size === 0;
}
updateSourceControls();
var sourceSearch = document.querySelector("#source-search");
if (sourceSearch) {
  sourceSearch.hidden = publisherSources.length <= 12;
  sourceSearch.setAttribute("aria-label", t("Search sources"));
  sourceSearch.placeholder = t("Search sources");
  sourceSearch.addEventListener("input", () => {
    const query = sourceSearch.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    for (const label of sourceOptions.querySelectorAll("label"))
      label.hidden = !(label.textContent || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(query);
    requiredElement("#no-matching-sources").hidden = [...sourceOptions.querySelectorAll("label")].some((label) => !label.hidden);
  });
}
var feedRoot = document.querySelector("script[data-feed-root]")?.dataset.feedRoot || import.meta.url;
var interval = 5 * 60 * 1e3;
var snapshot = null;
var publishedEditionTime = 0;
var publishedEditionCacheKey = `stringer:published-edition:${locale}:v1`;
var publishedSnapshotCacheKey = "stringer:published-snapshot:v1";
function readPublishedSnapshotCache() {
  try {
    const raw = localStorage.getItem(publishedSnapshotCacheKey);
    if (!raw) return null;
    return applyContentPermissions2(validateSnapshot2(JSON.parse(raw)));
  } catch {
    return null;
  }
}
function savePublishedSnapshotCache(value) {
  try {
    const previous = readPublishedSnapshotCache();
    if (!previous || Date.parse(value.generatedAt) >= Date.parse(previous.generatedAt))
      localStorage.setItem(publishedSnapshotCacheKey, JSON.stringify(value));
  } catch {
  }
}
function readPublishedEditionCache() {
  if (!publishedReader || !localizedEdition) return null;
  try {
    const raw = localStorage.getItem(publishedEditionCacheKey);
    if (!raw) return null;
    const data = validateEditionFeed(JSON.parse(raw), locale);
    return Object.values(data.sources).some((source) => source.status === "success" && source.stories.length) ? data : null;
  } catch {
    return null;
  }
}
function savePublishedEditionCache(data) {
  try {
    localStorage.setItem(publishedEditionCacheKey, JSON.stringify(data));
  } catch {
  }
}
function newestSourceSuccessAt(sources2) {
  return Object.values(sources2).flatMap((source) => source.lastSuccessAt ? [Date.parse(source.lastSuccessAt)] : []).filter(Number.isFinite).reduce((newest, at) => Math.max(newest, at), 0);
}
var retainedSources = /* @__PURE__ */ new Map();
function displayedSnapshot() {
  return { ...snapshot, sources: Object.fromEntries(Object.entries(snapshot.sources).map(([id, source]) => [id, retainedSources.get(id) ?? source])) };
}
function displayedWorldSources() {
  const displayed = displayedSnapshot().sources;
  return localizedEdition ? displayed : withEnglishAtomstrFallback(displayed, snapshot.sources, embeddedAtomstr, snapshotReferenceTime());
}
var loading = false;
var showingEmbeddedStringer = false;
var lastAttempt = 0;
var loadStarted = 0;
var loadDuration = 0;
var loadOutcome = "";
var loadStage = "";
var feedTimings = {};
var ImageSessionClass = null;
var searchImages2 = null;
var commonsSubject2 = commonsSubject;
var publishedThumbnails = {};
var localizedThumbnailResponseReceived = false;
function readPublishedThumbnails(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result = {};
  for (const [url, raw] of Object.entries(value)) {
    if (raw === null) {
      result[url] = null;
      continue;
    }
    if (!raw || typeof raw !== "object") continue;
    const entry = raw;
    if (typeof entry.file !== "string" || !isHeadlineThumbnail(entry.file) || typeof entry.suggested !== "boolean" || !entry.image || typeof entry.image !== "object") continue;
    try {
      const image = readIllustration({ ...entry.image });
      result[url] = { file: entry.file, image: { ...image, attribution: `${image.attribution} Thumbnail resized and converted to WebP.` }, suggested: entry.suggested };
    } catch {
    }
  }
  return result;
}
var commonsSearches = /* @__PURE__ */ new Map();
var suggestionQueue = /* @__PURE__ */ new Set();
var activeSuggestions = 0;
var suggestionObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) if (entry.isIntersecting) {
    suggestionObserver.unobserve(entry.target);
    const id = entry.target.dataset.storyId;
    if (id) suggestionQueue.add(id);
  }
  loadSuggestions();
}, { rootMargin: "100px" });
function loadSuggestions() {
  if (localizedEdition || publishedReader) {
    if (!searchImages2) return;
  } else if (!imageSession) {
    suggestionQueue.clear();
    return;
  }
  if (localizedEdition && publishedReader && !localizedThumbnailResponseReceived) return;
  for (const id of suggestionQueue) {
    if (activeSuggestions >= 2) break;
    suggestionQueue.delete(id);
    if ((localizedEdition || publishedReader) && Object.hasOwn(publishedThumbnails, id)) continue;
    const state = commonsSearches.get(id);
    if (!state || state.loading || state.searched || !localizedEdition && !publishedReader && !imageSession?.refs[id]) continue;
    activeSuggestions++;
    void findCommons(id, state.query, true).finally(() => {
      activeSuggestions--;
      loadSuggestions();
    });
  }
}
var imageSession = null;
var imageRefsKey = "";
var voter = null;
var accountNpub = "";
var accountNip05 = null;
var identityPending = false;
var connectingSigner = false;
var accountRevision = 0;
var connectedSigner;
var voteBusy = false;
var voteMessage = "";
var openImageReviews = /* @__PURE__ */ new Set();
var chosenImages = /* @__PURE__ */ new Map();
var skippedImages = /* @__PURE__ */ new Map();
var imageHistory = /* @__PURE__ */ new Map();
var choiceKey = (storyId, account = voter) => `${account}:${storyId}`;
function rememberImageAction(storyId, kind, candidateId, account = voter) {
  const key = choiceKey(storyId, account), history = imageHistory.get(key) || [];
  history.push({ kind, candidateId, chosen: chosenImages.get(key) || null, skipped: [...skippedImages.get(key) || []] });
  imageHistory.set(key, history.slice(-100));
}
function imageOptions(storyId) {
  const selection = imageSession?.selection(storyId);
  const chosen = chosenImages.get(choiceKey(storyId));
  const images = [...chosen ? [selection?.scores.find((score) => score.candidate.filePage === chosen.filePage)?.candidate || chosen] : [], ...selection?.winner ? [selection.winner] : [], ...selection?.scores.map((score) => score.candidate) || [], ...commonsSearches.get(storyId)?.results || []];
  return images.filter((image, index) => images.findIndex((other) => other.filePage === image.filePage) === index);
}
function skipImage(storyId, image) {
  if (!voter || !imageSession?.canVote(voter) || voteBusy) return;
  rememberImageAction(storyId, "skip", null);
  const key = choiceKey(storyId);
  skippedImages.set(key, [...skippedImages.get(key) || [], image.filePage]);
  renderWorld();
}
async function undoImage(storyId) {
  const key = choiceKey(storyId), history = imageHistory.get(key), action = history?.at(-1);
  if (!action || voteBusy) return;
  if (action.kind === "vote" && !await castImageVote(storyId, action.candidateId, false)) return;
  if (action.chosen) chosenImages.set(key, action.chosen);
  else chosenImages.delete(key);
  skippedImages.set(key, [...action.skipped]);
  history.pop();
  renderWorld();
}
async function castImageVote(storyId, candidateId, remember = true) {
  const session = imageSession, account = voter, signer = window.nostr;
  if (!session || !account || !signer || voteBusy) return false;
  const prior = session.selection(storyId).latest.get(account)?.vote.candidateId || null;
  voteBusy = true;
  voteMessage = "Waiting for your signer and relay confirmation\u2026";
  renderWorld();
  let published = false;
  try {
    const previousTime = session.selection(storyId).latest.get(account)?.event.created_at;
    const delay = previousTime ? (previousTime + 1) * 1e3 - Date.now() : 0;
    if (delay > 0 && delay < 2e3) await new Promise((resolve) => setTimeout(resolve, delay));
    await session.vote(signer, account, storyId, candidateId);
    if (remember) rememberImageAction(storyId, "vote", prior, account);
    const image = candidateId ? session.candidates.get(candidateId) : null;
    if (image) skippedImages.set(choiceKey(storyId, account), (skippedImages.get(choiceKey(storyId, account)) || []).filter((page) => page !== image.filePage));
    voteMessage = remember ? "Vote published." : "Previous approval restored.";
    published = true;
  } catch (error) {
    voteMessage = error instanceof Error ? error.message : "Could not publish your vote. Please retry.";
  } finally {
    voteBusy = false;
    renderWorld();
  }
  return published;
}
var imageToolbar = element("div", "", "image-toolbar");
var publishedReader = relayConfig.publishedReader;
var imageEditor = !publishedReader && new URLSearchParams(location.search).get("edit-images") === "1";
imageToolbar.hidden = true;
requiredElement(".footer-notes").append(imageToolbar);
function syncImages() {
  const refs = snapshot?.imageCandidates || {};
  const storyIds = Object.entries(snapshot?.sources || {}).filter(([id]) => id !== "stringer").flatMap(([, source]) => source.stories.flatMap((story) => story.noteId ? [story.noteId] : []));
  const key = JSON.stringify([refs, storyIds]);
  if (key !== imageRefsKey && ImageSessionClass && (!loading || !imageSession)) {
    imageSession?.close();
    imageSession = null;
    imageRefsKey = key;
    if (storyIds.length) imageSession = new ImageSessionClass(relayConfig, refs, () => renderWorld(), storyIds);
  }
  renderNostrAccount();
}
function hasSigner() {
  return typeof window.nostr?.getPublicKey === "function" && typeof window.nostr?.signEvent === "function";
}
function refreshAccount() {
  if (snapshot) renderWorld();
  else renderNostrAccount();
}
async function connectNostr() {
  if (!hasSigner() || connectingSigner) return;
  const signer = window.nostr, revision = ++accountRevision;
  connectedSigner = signer;
  connectingSigner = true;
  voteMessage = "";
  renderNostrAccount();
  try {
    let timer;
    const key = await Promise.race([
      signer.getPublicKey(),
      new Promise((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("Nostr connection timed out. Check your extension\u2019s permission prompt, then click Connect Nostr to retry.")), 1e4);
      })
    ]).finally(() => clearTimeout(timer));
    if (!/^[0-9a-f]{64}$/.test(key)) throw new Error("The signer returned an invalid account.");
    const identity = await import("./relay-reader.js?v=7f66eafeaf0f8a37");
    if (revision !== accountRevision || window.nostr !== signer) return;
    voter = key;
    accountNpub = identity.npubEncode(key);
    accountNip05 = null;
    identityPending = true;
    connectingSigner = false;
    refreshAccount();
    const address = await identity.readIdentity(key, relayConfig.relays, key === relayConfig.pubkey ? "_@stringerjournalism.org" : void 0);
    if (revision !== accountRevision || voter !== key || window.nostr !== signer) return;
    accountNip05 = address;
    identityPending = false;
    refreshAccount();
  } catch (error) {
    if (revision !== accountRevision) return;
    if (voter) {
      identityPending = false;
      accountNip05 = null;
    } else voteMessage = error instanceof Error ? error.message : "Could not connect to your signer.";
  } finally {
    if (revision === accountRevision) {
      connectingSigner = false;
      refreshAccount();
    }
  }
}
function renderNostrAccount() {
  const buttonFocused = imageToolbar.contains(document.activeElement);
  imageToolbar.replaceChildren();
  imageToolbar.hidden = localizedEdition || !imageEditor || !hasSigner();
  if (imageToolbar.hidden) return;
  if (voter) {
    const identity = element("div", "", "nostr-identity");
    const npub = element("code", accountNpub);
    npub.className = "account-npub";
    identity.append(npub, element("span", identityPending ? "Looking up NIP-05\u2026" : accountNip05 || "NIP-05 unavailable", "account-nip05"));
    imageToolbar.append(identity);
  }
  const connect = element("button", connectingSigner ? "Cancel Nostr connection" : voter ? "Disconnect Nostr" : "Connect Nostr");
  connect.type = "button";
  connect.disabled = voteBusy;
  connect.addEventListener("click", () => {
    if (voter || connectingSigner) disconnectNostr();
    else void connectNostr();
  });
  imageToolbar.append(connect);
  if (buttonFocused) connect.focus({ preventScroll: true });
  let status = voter && imageSession?.trustLive && !imageSession.canVote(voter) ? "This account is not followed by Stringer and cannot approve images." : voteMessage;
  if (!status && voter && imageSession) status = imageSession.canVote(voter) ? "You can approve illustrative images." : "Waiting for Stringer\u2019s follow list.";
  const message = element("p", status);
  message.setAttribute("role", "status");
  imageToolbar.append(message);
}
function disconnectNostr() {
  ++accountRevision;
  connectedSigner = void 0;
  connectingSigner = false;
  voter = null;
  accountNpub = "";
  accountNip05 = null;
  identityPending = false;
  voteMessage = "";
  refreshAccount();
}
function detectNostr() {
  if ((voter || connectingSigner) && (!hasSigner() || connectedSigner !== window.nostr)) disconnectNostr();
  else renderNostrAccount();
}
var signerChecks = 0;
var signerTimer = setInterval(() => {
  detectNostr();
  if (++signerChecks >= 40 || hasSigner()) clearInterval(signerTimer);
}, 250);
window.addEventListener("load", detectNostr);
window.addEventListener("nostr:ready", detectNostr);
detectNostr();
function creditLink(label, url) {
  const link = element("a", label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}
function creditEntry(credit) {
  const entry = element("section", "", "image-credit-entry");
  entry.append(element("h3", credit.title));
  if ("credit" in credit) {
    entry.append(element("p", credit.credit));
    return entry;
  }
  entry.prepend(element("p", t("Illustrative image"), "image-credit-kind"));
  entry.append(element("p", credit.creator));
  const links = element("div", "", "image-credit-links");
  links.append(
    creditLink(credit.sourceName || "Wikimedia Commons", credit.filePage),
    creditLink(credit.license.replace(/^CC-BY(-SA)?-/, "CC BY$1 "), credit.licenseUrl)
  );
  entry.append(links);
  if (credit.attribution.trim() !== credit.creator.trim()) {
    const details = element("details");
    details.append(element("summary", t("Full attribution")), element("p", credit.attribution));
    entry.append(details);
  }
  return entry;
}
var thumbnailCredits = /* @__PURE__ */ new WeakMap();
var creditDialog = element("dialog", "", "reader-dialog");
creditDialog.setAttribute("aria-labelledby", "image-credit-title");
var creditTitle = element("h2");
creditTitle.id = "image-credit-title";
var closeCredit = element("button", t("Close"), "reader-dialog-close");
closeCredit.type = "button";
closeCredit.autofocus = true;
closeCredit.addEventListener("click", () => creditDialog.close());
var creditHeader = element("div", "", "reader-dialog-header");
creditHeader.append(creditTitle, closeCredit);
var creditBody = element("div", "", "reader-dialog-body");
var creditEmpty = element("p", t("No image credits to show yet."));
creditDialog.append(creditHeader, creditBody);
document.body.append(creditDialog);
var relayStatus = requiredElement("#relay-status");
var feedStatusDialog = requiredElement("#feed-status-dialog");
var closeFeedStatus = requiredElement("#feed-status-dialog .reader-dialog-close");
var headlineImageStatus = requiredElement("#headline-image-status");
var headlineImageReasons = requiredElement("#headline-image-status ul");
relayStatus.textContent = t("Feed status");
requiredElement("#feed-status-title").textContent = relayStatus.textContent;
closeFeedStatus.textContent = t("Close");
relayStatus.addEventListener("click", () => {
  feedStatusDialog.showModal();
  renderHeadlineImageStatus();
});
closeFeedStatus.addEventListener("click", () => feedStatusDialog.close());
function openCredits(credits, includeSources = false) {
  creditTitle.textContent = t(includeSources ? "Credits" : "Image credits");
  creditEmpty.hidden = credits.length > 0;
  creditBody.replaceChildren(creditEmpty, ...credits.map(creditEntry));
  if (includeSources) {
    const sources2 = element("section", "", "image-credit-entry");
    sources2.append(
      element("h3", t("Story sources")),
      element("p", t("English newswire headlines come from publisher RSS feeds and are delivered over Nostr. Most other language editions use third-party Atomstr mirrors. The Kiswahili edition uses publisher RSS and Atom feeds.")),
      element("p", t("Courageous Stories comes from Stringer\u2019s curated collection of reporting. Each headline links to the original story."))
    );
    creditBody.prepend(sources2, element("h3", t("Image credits"), "credits-section-title"));
  }
  creditDialog.showModal();
  creditBody.scrollTop = 0;
}
var footerCredits = element("button", t("Credits"), "footer-credits");
footerCredits.type = "button";
footerCredits.setAttribute("aria-haspopup", "dialog");
footerCredits.addEventListener("click", () => {
  const credits = /* @__PURE__ */ new Map();
  for (const caption of document.querySelectorAll(".story-media:not(.image-loading) > .image-credit-caption")) {
    const { key, credit } = thumbnailCredits.get(caption);
    credits.set(key, credit);
  }
  openCredits([...credits.values()], true);
});
requiredElement(".footer-bottom > p").append(" ", footerCredits);
function thumbnailCredit(imageCredit) {
  const caption = element("figcaption", "", "image-credit-caption");
  thumbnailCredits.set(caption, { key: imageCredit.filePage, credit: imageCredit });
  caption.hidden = !new URL(imageCredit.licenseUrl).pathname.startsWith("/licenses/");
  if (caption.hidden) return caption;
  const credit = element("button", "", "image-credit-button");
  const icon = element("span", "", "image-credit-cc");
  icon.setAttribute("aria-hidden", "true");
  credit.append(icon);
  credit.type = "button";
  credit.title = t("Image credits");
  credit.setAttribute("aria-label", credit.title);
  credit.setAttribute("aria-haspopup", "dialog");
  credit.addEventListener("click", () => openCredits([imageCredit]));
  caption.append(credit);
  return caption;
}
function prepareImageSearch(storyId, title) {
  if (!commonsSearches.has(storyId)) {
    commonsSearches.set(storyId, { query: localizedEdition ? title.trim().slice(0, 200) : commonsSubject2(title), source: localizedEdition ? "commons" : "all", issues: [], loading: false, results: [], error: "", searched: false });
  }
}
function imageReview(storyId, title) {
  if (!hasSigner() || !voter || !imageSession?.canVote(voter)) return null;
  const selection = imageSession.selection(storyId);
  prepareImageSearch(storyId, title);
  const control = element("div", "", "image-review-control");
  control.dataset.storyId = storyId;
  const details = element("dialog", "", "image-review");
  details.id = `image-review-${storyId}`;
  details.setAttribute("aria-label", `Image choices for ${title}`);
  const open = element("button", "\u22EF");
  open.type = "button";
  open.title = "Review illustrative images";
  open.setAttribute("aria-label", "Review illustrative images");
  open.dataset.imageAction = `${storyId}:review`;
  const closeReview = () => {
    openImageReviews.delete(storyId);
    details.close();
    open.focus();
  };
  open.addEventListener("click", () => {
    const visible = imageOptions(storyId).find((image) => !skippedImages.get(choiceKey(storyId))?.includes(image.filePage));
    if (visible) chosenImages.set(choiceKey(storyId), visible);
    openImageReviews.add(storyId);
    details.showModal();
    const state = commonsSearches.get(storyId);
    if (state && !state.loading) void findCommons(storyId, state.query);
  });
  const close = element("button", "Close image review");
  close.type = "button";
  close.addEventListener("click", closeReview);
  details.addEventListener("cancel", () => {
    openImageReviews.delete(storyId);
  });
  details.append(close, element("h3", title), element("p", "Click an image to choose it. Approve it afterwards to share it with other readers."));
  queueMicrotask(() => {
    if (details.isConnected && openImageReviews.has(storyId)) details.showModal();
  });
  const grid = element("div", "", "image-choice-grid");
  const choose = (image) => {
    rememberImageAction(storyId, "choose", null);
    chosenImages.set(choiceKey(storyId), image);
    skippedImages.set(choiceKey(storyId), (skippedImages.get(choiceKey(storyId)) || []).filter((page) => page !== image.filePage));
    closeReview();
    renderWorld();
    queueMicrotask(() => document.querySelector(`[data-image-action="${storyId}:up"]`)?.focus());
  };
  const choiceButton = (image, img) => {
    const button = element("button", "", "image-choice");
    button.type = "button";
    button.setAttribute("aria-label", `Choose image: ${image.title}`);
    button.dataset.imageAction = `${storyId}:choose:${image.filePage}`;
    button.setAttribute("aria-pressed", String(chosenImages.get(choiceKey(storyId))?.filePage === image.filePage));
    button.append(img);
    button.addEventListener("click", () => choose(image));
    return button;
  };
  const current = selection.latest.get(voter)?.vote.candidateId;
  for (const { candidate, count } of selection.scores) {
    const figure = element("figure");
    const img = element("img");
    img.src = candidate.url;
    img.alt = candidate.alt;
    img.width = 120;
    img.height = 80;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    figure.append(choiceButton(candidate, img), thumbnailCredit(candidate));
    const selected = current === candidate.id;
    const button = element("button", selected ? "Withdraw approval" : `Upvote image (${count})`);
    button.type = "button";
    button.disabled = voteBusy;
    button.setAttribute("aria-pressed", String(selected));
    button.addEventListener("click", () => void castImageVote(storyId, selected ? null : candidate.id));
    figure.append(button);
    grid.append(figure);
  }
  {
    const state = commonsSearches.get(storyId);
    const form = element("form", "", "commons-search");
    const label = element("label", "Search reusable images for a person, place or subject");
    const sourceLabel = element("label", "Image source");
    const sourceSelect = element("select");
    sourceSelect.setAttribute("aria-label", "Image source");
    sourceSelect.dataset.imageAction = `${storyId}:source`;
    for (const [value, text2] of [["all", "All sources"], ["commons", "Wikimedia Commons"], ["openverse", "Openverse"], ["flickr", "Flickr via Openverse"], ["eu", "EU audiovisual library"], ["wellcome", "Wellcome Collection via Openverse"], ["smithsonian", "Smithsonian via Openverse"], ["europeana", "Europeana via Openverse"]]) {
      const option = element("option", text2);
      option.value = value;
      sourceSelect.append(option);
    }
    sourceSelect.value = state.source;
    sourceSelect.disabled = !!state?.loading;
    sourceSelect.addEventListener("change", () => {
      if (state) {
        state.source = sourceSelect.value;
        void findCommons(storyId, state.query);
      }
    });
    sourceLabel.append(sourceSelect);
    const input = element("input");
    input.type = "search";
    input.value = state.query;
    input.maxLength = 200;
    input.required = true;
    input.dataset.imageAction = `${storyId}:search`;
    label.append(input);
    input.addEventListener("input", () => {
      if (state) state.query = input.value;
    });
    const submit = element("button", state?.loading ? "Searching images\u2026" : "Search images");
    submit.type = "submit";
    submit.disabled = !!state?.loading;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void findCommons(storyId, input.value);
    });
    form.append(sourceLabel, label, submit);
    details.append(form);
    details.append(element("p", voter === relayConfig.pubkey ? "Everyone can see automatic suggestions. Publish and upvote your choice to share an approved image. This requests two signatures." : "Everyone can see automatic suggestions. Approve a published candidate to change the shared image. Stringer\u2019s account must publish new candidates first."));
    if (state?.error) details.append(element("p", state.error, "warning"));
    else if (state?.issues.length) details.append(element("p", state.issues.join(" "), "warning"));
    if (state?.searched && !state.loading && !state.error && !state.results.length)
      details.append(element("p", "No reusable images found. Try a specific person, place or subject."));
    for (const image of imageOptions(storyId)) {
      if (selection.scores.some((score) => score.candidate.filePage === image.filePage)) continue;
      const figure = element("figure");
      const preview = element("img");
      preview.src = image.url;
      preview.alt = image.alt;
      preview.width = 120;
      preview.height = 80;
      preview.loading = "lazy";
      preview.referrerPolicy = "no-referrer";
      const publish = element("button", "Publish and upvote image");
      publish.type = "button";
      publish.disabled = voteBusy || voter !== relayConfig.pubkey;
      publish.addEventListener("click", () => void publishCommons(storyId, image));
      figure.append(choiceButton(image, preview), thumbnailCredit(image), publish);
      grid.append(figure);
    }
  }
  details.insertBefore(grid, details.querySelector("form"));
  control.append(open, details);
  return control;
}
async function publishCommons(storyId, image) {
  const session = imageSession, account = voter, signer = window.nostr;
  if (!session || !account || !signer || voteBusy) return;
  const prior = session.selection(storyId).latest.get(account)?.vote.candidateId || null;
  voteBusy = true;
  voteMessage = "Approve two signer requests: the image candidate, then your vote.";
  renderWorld();
  try {
    const id = await session.propose(signer, account, storyId, image);
    await session.vote(signer, account, storyId, id);
    rememberImageAction(storyId, "vote", prior, account);
    skippedImages.set(choiceKey(storyId, account), (skippedImages.get(choiceKey(storyId, account)) || []).filter((page) => page !== image.filePage));
    voteMessage = "Image and approval published.";
  } catch (error) {
    voteMessage = error instanceof Error ? error.message : "Could not publish the image. Please retry.";
  } finally {
    voteBusy = false;
    renderWorld();
  }
}
function imageControls(storyId, title, image) {
  const controls = element("div", "", "image-controls");
  if (image) {
    const candidateId = "id" in image && typeof image.id === "string" ? image.id : null;
    const selected = candidateId && imageSession?.selection(storyId).latest.get(voter)?.vote.candidateId === candidateId;
    const label = selected ? "Withdraw approval" : candidateId ? "Approve suggested image" : "Publish and upvote image";
    const up = element("button", selected ? "\u2713" : "\u2191");
    up.type = "button";
    up.title = label;
    up.setAttribute("aria-label", label);
    up.setAttribute("aria-pressed", String(!!selected));
    up.dataset.imageAction = `${storyId}:up`;
    up.disabled = voteBusy || !candidateId && voter !== relayConfig.pubkey;
    up.addEventListener("click", () => {
      if (candidateId) void castImageVote(storyId, selected ? null : candidateId);
      else void publishCommons(storyId, image);
    });
    const down = element("button", "\u2193");
    down.type = "button";
    down.title = "Skip image for me";
    down.setAttribute("aria-label", "Skip image for me");
    down.dataset.imageAction = `${storyId}:down`;
    down.disabled = voteBusy;
    down.addEventListener("click", () => skipImage(storyId, image));
    controls.append(up, down);
  }
  const undo = element("button", "\u21B6");
  undo.type = "button";
  undo.title = "Undo image choice";
  undo.setAttribute("aria-label", "Undo image choice");
  undo.dataset.imageAction = `${storyId}:undo`;
  undo.disabled = voteBusy || !imageHistory.get(choiceKey(storyId))?.length;
  undo.addEventListener("click", () => void undoImage(storyId));
  controls.append(undo);
  const review = imageReview(storyId, title);
  if (review) controls.append(review);
  return controls;
}
async function findCommons(storyId, query, suggest = false) {
  if (!searchImages2 || commonsSearches.get(storyId)?.loading) return;
  const state = commonsSearches.get(storyId) || { query, source: "all", issues: [], loading: false, results: [], error: "", searched: false };
  Object.assign(state, { query, loading: true, results: state.query === query ? state.results : [], error: "", issues: [], searched: false });
  commonsSearches.set(storyId, state);
  renderWorld();
  try {
    const result = await searchImages2(query, state.source, suggest, fetch, (partial) => {
      if (partial.images.length) state.results = partial.images;
      state.issues = partial.issues;
      renderWorld();
    }, locale.split("-")[0]);
    state.results = result.images;
    state.issues = result.issues;
    if (!result.images.length && result.issues.length) state.error = result.issues.join(" ");
  } catch (error) {
    state.error = error instanceof Error ? error.message : "Image search is unavailable. Please retry.";
  } finally {
    state.loading = false;
    state.searched = true;
    renderWorld();
  }
}
window.addEventListener("pagehide", () => imageSession?.close());
window.addEventListener("pageshow", (event) => {
  if (event.persisted && snapshot) {
    imageRefsKey = "";
    renderWorld();
  }
});
var stringerList = requiredElement("#stringer-news");
var preloadedStringer = Array.from(stringerList.querySelectorAll("article .story-body > a"));
var stringerOrder = new Map(preloadedStringer.map((link, index) => [link.href, index]));
var preloadedStringerImages = new Map(Array.from(
  stringerList.querySelectorAll("article figure img"),
  (image) => [image.closest("article").querySelector("a").href, image]
));
var initialStringerCount = stringerOrder.size;
function shuffledStringerStories(stories) {
  const unseen = [...new Set(stories.map((story) => story.url))].filter((url) => !stringerOrder.has(url));
  for (let index = unseen.length - 1; index > 0; index--) {
    const chosen = Math.floor(Math.random() * (index + 1));
    [unseen[index], unseen[chosen]] = [unseen[chosen], unseen[index]];
  }
  for (const url of unseen) stringerOrder.set(url, stringerOrder.size);
  return [...stories].sort((a, b) => stringerOrder.get(a.url) - stringerOrder.get(b.url));
}
function element(tag, text2, className) {
  const node = document.createElement(tag);
  if (text2) node.textContent = text2;
  if (className) node.className = className;
  return node;
}
function storyPlaceholder(label) {
  const placeholder = element("div", "", "story-placeholder");
  if (label) {
    placeholder.title = label;
    placeholder.setAttribute("role", "img");
    placeholder.setAttribute("aria-label", label);
  } else {
    placeholder.setAttribute("aria-hidden", "true");
  }
  return placeholder;
}
function imageCreditKey(image) {
  const { url, filePage, title, alt, creator, attribution, license, licenseUrl, sourceName } = image;
  return [url, filePage, title, alt, creator, attribution, license, licenseUrl, sourceName];
}
var storyCards = /* @__PURE__ */ new WeakMap();
function renderStories(target, stories, emptyMessage) {
  const oldChildren = [...target.children];
  const available = /* @__PURE__ */ new Map();
  for (const child of oldChildren) {
    const card = storyCards.get(child);
    if (!card) continue;
    const matches = available.get(card.key) ?? [];
    matches.push(child);
    available.set(card.key, matches);
  }
  const cards = [];
  const usePlaceholder = target.id === "stringer-news";
  const wire = target.id === "world-news";
  const trusted = hasSigner() && voter && imageSession?.canVote(voter) ? voter : null;
  for (const [index, story] of stories.entries()) {
    const url = safeUrl3(story.url);
    if (!url) continue;
    const approvedMedia = usePlaceholder ? STRINGER_MEDIA.get(url) : null;
    const localImage = CONTENT_PERMISSIONS2.stringer.images && approvedMedia?.image ? locale === "en-US" && feedRoot === import.meta.url ? approvedMedia.image : new URL(approvedMedia.image, import.meta.url).href : null;
    const imageStoryId = wire && !localizedEdition ? story.noteId : void 0;
    const searchId = wire && (localizedEdition || publishedReader) ? url : imageStoryId;
    const hasPublishedThumbnail = !!searchId && Object.hasOwn(publishedThumbnails, url);
    const publishedThumbnail = hasPublishedThumbnail ? publishedThumbnails[url] : void 0;
    const selection = imageStoryId ? imageSession?.selection(imageStoryId) : null;
    if (searchId && !hasPublishedThumbnail) prepareImageSearch(searchId, story.title);
    const search = searchId ? commonsSearches.get(searchId) : void 0;
    const publishedImage = imageStoryId && publishedReader ? snapshot?.illustrations?.[imageStoryId] : void 0;
    const commons = publishedThumbnail ? publishedThumbnail.image : publishedImage ?? (imageStoryId && !publishedReader ? imageOptions(imageStoryId).find((image) => !skippedImages.get(choiceKey(imageStoryId))?.includes(image.filePage)) : hasPublishedThumbnail ? void 0 : search?.results[0]);
    const imageData = wire ? commons : story.image;
    const imageUrl = wire ? publishedThumbnail ? new URL(`./${publishedThumbnail.file}`, feedRoot).href : commons?.url : safeImageUrl(imageData?.url) || localImage;
    const suggested = publishedThumbnail ? publishedThumbnail.suggested : !!commons && !publishedImage && commons.filePage !== selection?.winner?.filePage;
    const key = JSON.stringify([
      story,
      hasPublishedThumbnail,
      publishedThumbnail?.file,
      commons && imageCreditKey(commons),
      !!(imageStoryId && trusted),
      commons ? null : [search?.error, search?.searched, !!search?.results.length]
    ]);
    const controls = imageStoryId && trusted ? JSON.stringify([
      trusted,
      voteBusy,
      search,
      selection?.scores,
      selection?.latest.get(trusted)?.vote.candidateId,
      chosenImages.get(choiceKey(imageStoryId)),
      !!imageHistory.get(choiceKey(imageStoryId))?.length
    ]) : null;
    const existing = available.get(key)?.shift();
    if (existing) {
      const card = storyCards.get(existing);
      if (imageStoryId && trusted && card.controls !== controls) {
        existing.querySelector(".image-controls").replaceWith(imageControls(imageStoryId, story.title, commons));
        card.controls = controls;
      }
      if (card.suggested !== suggested) {
        existing.querySelector(".story-media img").toggleAttribute("data-suggested", suggested);
        card.suggested = suggested;
      }
      if (searchId && !hasPublishedThumbnail && !search?.loading && !search?.searched)
        suggestionObserver.observe(existing.querySelector(".wire-thumbnail"));
      cards.push(existing);
      continue;
    }
    const article = element("article", "", "story");
    article.dir = "auto";
    const body = element("div", "", "story-body");
    const showPlaceholder = () => {
      const placeholder = storyPlaceholder();
      placeholder.classList.add("story-media");
      article.classList.add("with-image");
      article.prepend(placeholder);
    };
    let wireFigure = null;
    if (wire) {
      article.classList.add("with-image");
      wireFigure = element("figure", "", "story-media wire-thumbnail");
      if (hasPublishedThumbnail && !publishedThumbnail && !commons) wireFigure.dataset.publishedMiss = "true";
      if (searchId && !hasPublishedThumbnail) {
        wireFigure.dataset.storyId = searchId;
        if (!search?.loading && !search?.searched) suggestionObserver.observe(wireFigure);
      }
      article.append(wireFigure);
    }
    const preloadedImage = usePlaceholder ? preloadedStringerImages.get(url) : void 0;
    if (preloadedImage?.naturalWidth) {
      article.classList.add("with-image");
      article.append(preloadedImage.closest("figure"));
    } else if (imageUrl) {
      const figure = wireFigure || element("figure", "", "story-media");
      const placeholder = storyPlaceholder();
      figure.classList.add("image-loading");
      figure.append(placeholder);
      const image = element("img");
      image.alt = imageData?.alt || "";
      image.width = wire ? 120 : 240;
      image.height = wire ? 80 : 240;
      image.loading = index === 0 ? "eager" : "lazy";
      image.decoding = "async";
      image.referrerPolicy = "no-referrer";
      let triedLocal = imageUrl === localImage;
      const photoCredit = triedLocal ? "" : story.image?.credit;
      let caption;
      if (commons) {
        caption = thumbnailCredit(commons);
        image.toggleAttribute("data-suggested", suggested);
      } else if (photoCredit) {
        caption = element("figcaption", photoCredit, "image-credit-caption");
        thumbnailCredits.set(caption, { key: url, credit: { title: story.title, credit: photoCredit } });
      }
      image.addEventListener("load", () => {
        const reveal = () => {
          placeholder.hidden = true;
          figure.classList.remove("image-loading");
          renderHeadlineImageStatus();
        };
        void image.decode().then(reveal, reveal);
      });
      image.addEventListener("error", () => {
        caption?.remove();
        if (localImage && !triedLocal) {
          triedLocal = true;
          placeholder.hidden = false;
          figure.classList.add("image-loading");
          image.src = localImage;
          return;
        }
        storyCards.delete(article);
        (image.closest("a") || image).remove();
        placeholder.replaceWith(storyPlaceholder(t("Image unavailable")));
        figure.classList.remove("image-loading");
        figure.classList.add("image-load-failed");
        renderHeadlineImageStatus();
      });
      image.src = imageUrl;
      if (wire && commons) {
        figure.classList.add("wire-thumbnail");
        const imageLink = element("a");
        imageLink.href = url;
        imageLink.target = "_blank";
        imageLink.rel = "noopener noreferrer";
        imageLink.setAttribute("aria-label", story.title);
        if (trusted) {
          imageLink.setAttribute("role", "button");
          imageLink.setAttribute("aria-label", `Change image for ${story.title}`);
          imageLink.addEventListener("click", (event) => {
            event.preventDefault();
            article.querySelector('[data-image-action$=":review"]').click();
          });
          imageLink.addEventListener("keydown", (event) => {
            if (event.key === " ") {
              event.preventDefault();
              imageLink.click();
            }
          });
        }
        imageLink.append(image);
        figure.append(imageLink);
      } else figure.append(image);
      if (caption) figure.append(caption);
      article.classList.add("with-image");
      if (!wire) article.append(figure);
    } else if (usePlaceholder) {
      showPlaceholder();
    }
    const link = element("a");
    link.href = articleLink2(url);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(element("h3", story.title));
    body.append(link);
    if (story.credits) body.append(element("p", story.credits, "credits"));
    if (story.summary) body.append(element("p", story.summary, "summary"));
    const meta = element("div", "", "meta");
    const sourceLabel = element("span", story.source || new URL(url).hostname.replace(/^www\./, ""), "source");
    if (locale.startsWith("pt-") && story.sourceCountry) {
      const flag = element("span", story.sourceCountry === "BR" ? "\u{1F1E7}\u{1F1F7}" : "\u{1F1F5}\u{1F1F9}", "source-flag");
      flag.setAttribute("role", "img");
      flag.setAttribute("aria-label", story.sourceCountry === "BR" ? "Brasil" : "Portugal");
      sourceLabel.prepend(flag, document.createTextNode(" "));
    }
    meta.append(sourceLabel);
    if (story.mirroredVia) meta.append(element("span", t("via {network} / Atomstr", { network: story.mirroredVia }), "mirror-provenance"));
    else if (story.atomstr && !localizedEdition) meta.append(element("span", "via Atomstr", "mirror-provenance"));
    const publishedAt = story.publishedAt || approvedMedia?.publishedAt;
    if (publishedAt) {
      const time = element("time", formatLocalDateTime(publishedAt, locale));
      time.title = t(story.atomstr ? "Atomstr mirror timestamp ({zone})" : "Local time ({zone})", { zone: Intl.DateTimeFormat().resolvedOptions().timeZone });
      time.dateTime = publishedAt;
      meta.append(time);
    } else if (story.publicationDate || approvedMedia?.publicationDate) {
      const publicationDate = story.publicationDate || approvedMedia?.publicationDate;
      const time = element("time", formatPublicationDate(publicationDate, locale));
      time.dateTime = publicationDate;
      time.title = t("Publication date; source does not provide a confirmed time zone and time");
      meta.append(time);
    } else if (story.credits) {
      meta.append(element("span", t("Publication date unavailable")));
    }
    if (meta.querySelector("time")) {
      const separator = element("span", "\xB7");
      separator.setAttribute("aria-hidden", "true");
      meta.firstElementChild.after(separator);
    }
    body.append(meta);
    if (searchId && hasPublishedThumbnail && !publishedThumbnail && !commons) {
      wireFigure?.append(storyPlaceholder(t("Image unavailable")));
    } else if (searchId && !hasPublishedThumbnail && !commons) {
      if (search?.error) wireFigure?.append(storyPlaceholder(t("Image unavailable")));
      else if (search?.searched && (search.results.length || trusted)) {
        const message = search.results.length ? "No more suggestions. Undo a skip or search again." : "No reusable image found. Open image review to refine the search.";
        wireFigure?.append(element("p", message, "image-search-status"));
      } else {
        wireFigure?.append(storyPlaceholder(search?.searched ? t("No reusable image found for this headline.") : void 0));
      }
    }
    if (imageStoryId && trusted) wireFigure?.insertBefore(imageControls(imageStoryId, story.title, commons), wireFigure.querySelector("figcaption"));
    article.append(body);
    storyCards.set(article, { key, controls, suggested });
    cards.push(article);
  }
  const keep = new Set(cards);
  for (const child of oldChildren) {
    if (keep.has(child)) continue;
    for (const media of child.querySelectorAll(".wire-thumbnail")) suggestionObserver.unobserve(media);
    child.remove();
  }
  let next = target.firstElementChild;
  for (const card of cards) {
    if (card !== next) target.insertBefore(card, next);
    next = card.nextElementSibling;
  }
  if (!cards.length && emptyMessage) target.append(element("p", emptyMessage, "empty"));
}
var mobileLayout = matchMedia("(max-width: 767px)");
var sections = [
  { list: requiredElement("#world-news"), button: requiredElement("#world-more"), more: "Show more headlines", fewer: "Show fewer headlines", expanded: false },
  { list: requiredElement("#stringer-news"), button: requiredElement("#stringer-more"), more: "Show more courageous stories", fewer: "Show fewer courageous stories", expanded: false }
];
function headlineImageReason(figure) {
  if (figure.classList.contains("image-load-failed")) return t("The image could not be loaded.");
  if (figure.classList.contains("image-loading")) return t("The image is waiting to load.");
  if (figure.querySelector(":scope > a > img")) return null;
  if (figure.dataset.publishedMiss) return t("Image unavailable");
  const id = figure.dataset.storyId;
  if (!id) return t("Image lookup is unavailable for this headline.");
  if (!localizedEdition && skippedImages.get(choiceKey(id))?.length && imageOptions(id).length)
    return t("Available image suggestions were skipped.");
  const search = commonsSearches.get(id);
  if (search.error) return t("Image search failed. {details}", { details: search.error });
  return search.searched ? t("No reusable image found for this headline.") : t("Image search is pending.");
}
function renderHeadlineImageStatus() {
  if (!feedStatusDialog.open) return;
  const entries = [];
  for (const figure of document.querySelectorAll("#world-news article:not([hidden]) > .wire-thumbnail")) {
    const reason = headlineImageReason(figure);
    if (!reason) continue;
    const title = element("strong", figure.closest("article").querySelector(".story-body h3").textContent);
    title.dir = "auto";
    const entry = element("li");
    entry.append(title, reason);
    entries.push(entry);
  }
  headlineImageReasons.replaceChildren(...entries);
  headlineImageStatus.hidden = !entries.length;
}
function updateStoryVisibility() {
  for (const section of sections) {
    const cards = [...section.list.querySelectorAll("article")];
    cards.forEach((card, index) => {
      card.hidden = mobileLayout.matches && !section.expanded && index >= 5;
    });
    section.button.hidden = !mobileLayout.matches || cards.length <= 5;
    section.button.setAttribute("aria-expanded", String(section.expanded));
    section.button.textContent = t(section.expanded ? section.fewer : section.more);
    section.button.setAttribute("aria-label", section.button.textContent);
  }
  if (!mobileLayout.matches && stringerList.querySelector("article")) {
    const bottom = stringerList.getBoundingClientRect().bottom;
    let reachedEnd = false;
    const world = sections[0];
    for (const card of world.list.querySelectorAll("article")) {
      if (reachedEnd && localizedEdition) world.button.hidden = false;
      card.hidden = reachedEnd && !(localizedEdition && world.expanded);
      if (!reachedEnd && card.getBoundingClientRect().bottom >= bottom) reachedEnd = true;
    }
  }
  renderHeadlineImageStatus();
}
for (const section of sections) {
  section.button.addEventListener("click", () => {
    section.expanded = !section.expanded;
    updateStoryVisibility();
  });
}
mobileLayout.addEventListener("change", updateStoryVisibility);
function renderStatuses() {
  requiredElement(".collection-link").hidden = loading && !requiredElement("#stringer-news").querySelector("article");
  const relayDetails = requiredElement("#relay-status-details");
  relayDetails.replaceChildren();
  const notes = [];
  const seconds = ((loading ? performance.now() - loadStarted : loadDuration) / 1e3).toFixed(1);
  notes.push(loading ? t("{stage} Total elapsed: {seconds} s.", { stage: loadStage, seconds }) : t("Latest feed load: {timing}.", { timing: t("{outcome} in {seconds} s", { outcome: t(loadOutcome), seconds }) }));
  if (Object.keys(feedTimings).length) {
    notes.push(t("Story retrieval from news relays:"));
    for (const source of SOURCES2) {
      const feed = feedTimings[source.id];
      if (!feed) continue;
      const elapsed = ((feed.durationMs ?? performance.now() - feed.startedAt) / 1e3).toFixed(1);
      const state = feed.state;
      const description = state === "empty" ? t("no published stories") : state === "loaded" ? t("loaded in {seconds} s", { seconds: elapsed }) : state === "loading" ? t("loading \xB7 {seconds} s elapsed \xB7 {received}/{total} stories", { seconds: elapsed, received: feed.received, total: feed.total }) : t("{received}/{total} stories received after {seconds} s", { seconds: elapsed, received: feed.received, total: feed.total });
      notes.push(`${source.name} \xB7 ${description}`);
    }
  }
  const displayed = snapshot ? displayedWorldSources() : null;
  const maxEditionAge = localizedEdition ? LOCALIZED_SNAPSHOT_MAX_AGE_MS2 : CDN_SNAPSHOT_MAX_AGE_MS2;
  if (snapshot && !loading && Date.parse(snapshot.generatedAt) > 0 && Date.now() - Date.parse(snapshot.generatedAt) >= maxEditionAge) {
    const staleNotice = t("This edition was last verified at {time}. Updates are unavailable; retrying automatically.", {
      time: formatLocalDateTime(snapshot.generatedAt, locale)
    });
    if (!feedback.textContent.includes(staleNotice)) feedback.textContent = feedback.textContent ? `${feedback.textContent} ${staleNotice}` : staleNotice;
  }
  if (displayed) for (const group of ["world", "stringer"]) {
    const target = requiredElement(`#${group}-status`);
    target.replaceChildren();
    const sources2 = group === "stringer" ? SOURCES2.filter((s) => s.id === "stringer") : publisherSources.filter((s) => !disabledSources.has(s.id));
    for (const source of sources2) {
      const entry = snapshot.sources[source.id];
      if (entry.status === "paused") continue;
      if (collectedSwahiliPublishers.some((publisher) => publisher.id === source.id) && entry.lastSuccessAt)
        notes.push(t("{source}: fetched for this build at {time}.", { source: source.name, time: formatLocalDateTime(entry.lastSuccessAt, locale) }));
      const retained = retainedSources.get(source.id);
      if (retained) notes.push(`${source.name} \xB7 Showing ${retained.stories.length} previously collected stories${retained.lastSuccessAt ? ` from ${formatLocalDateTime(retained.lastSuccessAt)}` : ""}.`);
      const fallbackCount = displayed[source.id].stories.length - (retained ?? entry).stories.length;
      if (fallbackCount > 0) notes.push(`${source.name} \xB7 ${fallbackCount} from cached Atomstr`);
      if (relayConfig.enabled) {
        const counts = [];
        if ((entry.unavailable ?? 0) > 0 && !loading) counts.push(t("{count} unavailable", { count: entry.unavailable }));
        if ((entry.pending ?? 0) > 0) counts.push(t("{count} queued", { count: entry.pending }));
        if (counts.length) notes.push(`${source.name} \xB7 ${counts.join(" \xB7 ")}`);
      }
      if (entry.status === "failure" && !(loading && entry.unavailable)) {
        const hasStories = displayed[source.id].stories.length || entry.stories.length || source.id === "stringer" && showingEmbeddedStringer;
        const warning = t("{source}: refresh unavailable.{retained}", { source: source.name, retained: t(hasStories ? " Showing previously collected stories." : " No stories available.") });
        if (localizedEdition && group === "world") notes.push(warning);
        else target.append(element("p", warning, "warning"));
      }
    }
  }
  for (const note of notes) relayDetails.append(element("p", note));
  relayStatus.hidden = notes.length === 0;
}
function appendPublisherLinks(list) {
  const links = element("p", "", "publisher-links");
  for (const rawSource of publisherSources) {
    const source = rawSource;
    const name = source.name;
    const href = source.homepage;
    if (!href) continue;
    const link = element("a", source.linkLabel || name);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (links.childNodes.length) links.append(document.createTextNode(" \xB7 "));
    links.append(link);
  }
  if (links.childNodes.length) list.append(links);
}
function renderWorld() {
  if (!snapshot) return;
  const dialogScroll = [...document.querySelectorAll("dialog.image-review[open]")].map((dialog) => ({ id: dialog.id, top: dialog.scrollTop }));
  const focused = document.activeElement;
  const focusAction = focused?.dataset.imageAction;
  const selectionRange = focused instanceof HTMLInputElement ? [focused.selectionStart, focused.selectionEnd] : null;
  const current = snapshot;
  syncImages();
  const selected = selectedSources();
  const worldPaused = selected.length > 0 && selected.every((id) => current.sources[id].status === "paused");
  const allFailed = localizedEdition && selected.length > 0 && selected.every((id) => current.sources[id].status === "failure");
  const list = requiredElement("#world-news");
  const stories = worldStories({ sources: displayedWorldSources() }, selected, publisherSources);
  renderStories(
    list,
    localizedEdition ? stories.slice(0, 300) : stories,
    !selected.length ? t("No sources selected.") : loading ? "" : worldPaused || allFailed ? t("Global headlines are currently unavailable.") : t("No headlines available in this collection.")
  );
  if (!selected.length) {
    const button = element("button", t("Enable all"), "enable-all-empty");
    button.type = "button";
    button.addEventListener("click", enableAllSources);
    list.append(button);
  }
  if (!localizedEdition && worldPaused) appendPublisherLinks(list);
  renderStatuses();
  updateStoryVisibility();
  queueMicrotask(() => {
    for (const { id, top } of dialogScroll) {
      const dialog = document.getElementById(id);
      if (dialog) dialog.scrollTop = top;
    }
  });
  if (focusAction) queueMicrotask(() => {
    const next = [...document.querySelectorAll("[data-image-action]")].find((node) => node.dataset.imageAction === focusAction);
    next?.focus({ preventScroll: true });
    if (next instanceof HTMLInputElement && selectionRange) next.setSelectionRange(selectionRange[0], selectionRange[1]);
  });
}
function render() {
  const source = displayedSnapshot().sources.stringer;
  if (!loading && (source.status === "success" || source.status === "paused")) showingEmbeddedStringer = false;
  if (!showingEmbeddedStringer) {
    renderStories(stringerList, shuffledStringerStories(source.stories), loading ? "" : t("Courageous stories are currently unavailable. Visit the Stringer collection below."));
    preloadedStringerImages.clear();
  }
  renderWorld();
}
async function loadCdnSnapshot() {
  try {
    const response = await fetch(new URL("./data/news.json", feedRoot), {
      cache: "no-cache",
      credentials: "omit",
      signal: AbortSignal.timeout(15e3)
    });
    if (!response.ok) return null;
    const value = applyContentPermissions2(validateSnapshot2(JSON.parse(await readResponseText(response))));
    for (const [id, image] of Object.entries(value.illustrations ?? {})) {
      try {
        value.illustrations[id] = readIllustration({ ...image });
      } catch {
        delete value.illustrations[id];
      }
    }
    savePublishedSnapshotCache(value);
    return value;
  } catch {
    return null;
  }
}
async function load() {
  if (localizedEdition) return loadLocalized();
  if (loading) return;
  if (publishedReader && !snapshot) {
    snapshot = readPublishedSnapshotCache();
    if (snapshot) render();
  }
  loading = true;
  lastAttempt = Date.now();
  loadStarted = performance.now();
  loadStage = t(snapshot ? "Checking for updates\u2026" : "Loading news\u2026");
  loadOutcome = "";
  feedTimings = {};
  renderStatuses();
  const loadTimer = setInterval(renderStatuses, 1e3);
  document.querySelectorAll(".story-list").forEach((list) => list.setAttribute("aria-busy", "true"));
  feedback.textContent = "";
  let bootstrap;
  let relaySettled = false;
  try {
    let next;
    if (relayConfig.enabled && !publishedReader) {
      const reader = await import("./relay-reader.js?v=7f66eafeaf0f8a37");
      ImageSessionClass = reader.ImageSession;
      searchImages2 = reader.searchImages;
      commonsSubject2 = reader.commonsSubject;
      if (!snapshot) {
        snapshot = reader.cachedRelaySnapshot(relayConfig);
        if (snapshot) render();
      }
      if (!snapshot || Date.now() - Date.parse(snapshot.generatedAt) > STALE_MS2) {
        loadStage = t("Loading news\u2026");
        renderStatuses();
        bootstrap = loadCdnSnapshot().then((cdn) => {
          if (relaySettled || !cdn) return;
          if (!snapshot || Date.parse(cdn.generatedAt) >= Date.parse(snapshot.generatedAt)) {
            snapshot = cdn;
            retainedSources.clear();
            render();
          }
        });
      }
      next = await reader.readRelaySnapshot(relayConfig, (message) => {
        const retry = message.match(/^Received (\d+) published notes\. Retrying (\d+) missing notes…$/);
        loadStage = retry ? t("Received {received} published notes. Retrying {missing} missing notes\u2026", { received: retry[1], missing: retry[2] }) : t(message);
        renderStatuses();
        console.info("[Stringer reader]", message);
      }, (partial) => {
        if (snapshot && Date.parse(partial.generatedAt) < Date.parse(snapshot.generatedAt)) return;
        for (const source of SOURCES2) {
          const current = partial.sources[source.id];
          const previous = retainedSources.get(source.id) ?? snapshot?.sources[source.id];
          if (previous && current.status !== "paused" && previous.stories.length > current.stories.length)
            retainedSources.set(source.id, previous);
          else retainedSources.delete(source.id);
        }
        snapshot = partial;
        relaySettled = true;
        render();
      }, (timings) => {
        feedTimings = timings;
        renderStatuses();
      });
      relaySettled = true;
    } else {
      const cdn = await loadCdnSnapshot();
      if (!cdn) throw new Error("HTTP unavailable");
      next = cdn;
    }
    if (snapshot && Date.parse(next.generatedAt) < Date.parse(snapshot.generatedAt))
      throw new Error("Older snapshot returned");
    if (publishedReader && !localizedEdition) publishedThumbnails = readPublishedThumbnails(next.thumbnails);
    retainedSources.clear();
    snapshot = next;
    render();
    loadOutcome = Object.values(next.sources).some((source) => source.unavailable) ? "Partially loaded" : "Loaded";
    feedback.textContent = "";
  } catch (error) {
    await bootstrap;
    loadOutcome = "Failed";
    console.error("[Stringer reader] Collection refresh failed:", error);
    feedback.textContent = t(snapshot ? "Could not check for updates. Keeping the previously loaded collection." : "The news collection is unavailable. We\u2019ll retry automatically.");
    if (!snapshot) {
      const sources2 = withEnglishAtomstrFallback({}, {}, embeddedAtomstr, snapshotReferenceTime());
      const stories = worldStories({ sources: sources2 }, Object.keys(sources2), publisherSources);
      renderStories(requiredElement("#world-news"), stories, "");
      updateStoryVisibility();
      requiredElement("#world-status").textContent = stories.length ? "Live headlines unavailable. Showing cached headlines." : t("Headlines unavailable.");
      if (!stories.length) appendPublisherLinks(requiredElement("#world-news"));
      if (!showingEmbeddedStringer) requiredElement("#stringer-status").textContent = t("Courageous stories unavailable. You can still visit the Stringer collection below.");
    }
  } finally {
    loadDuration = performance.now() - loadStarted;
    for (const feed of Object.values(feedTimings)) {
      if (feed.state === "loading") {
        feed.durationMs = performance.now() - feed.startedAt;
        feed.state = "partial";
      }
    }
    clearInterval(loadTimer);
    loading = false;
    finishStoryListLoad();
    if (snapshot) render();
    else renderStatuses();
  }
}
function includeEmbeddedHeadlines(sources2) {
  const cutoff = snapshotReferenceTime() - ATOMSTR_MAX_AGE_MS;
  for (const { id } of publisherSources) {
    const cached = sources2[id];
    const entry = embeddedAtomstr[id];
    if (!entry?.lastSuccessAt || entry.lastSuccessAt <= (cached.lastSuccessAt ?? "")) continue;
    const stories = entry.stories.filter((story) => Date.parse(story.publishedAt ?? "") >= cutoff);
    if (stories.length) sources2[id] = {
      ...cached,
      stories: publishedReader ? [...stories, ...cached.stories] : stories,
      lastSuccessAt: entry.lastSuccessAt
    };
  }
}
async function refreshPublishedHeadlines() {
  try {
    const path = EDITIONS.find((edition) => edition.locale === locale).path;
    const response = await fetch(new URL(`./${path}/headlines.json`, feedRoot), {
      cache: "no-cache",
      credentials: "omit",
      signal: AbortSignal.timeout(15e3)
    });
    if (!response.ok) throw new Error("Published headlines unavailable");
    const data = validateEditionFeed(JSON.parse(await readResponseText(response)), locale);
    const hasVerifiedStories = Object.values(data.sources).some((source) => source.status === "success" && source.stories.length > 0);
    if (!hasVerifiedStories) throw new Error("Published edition is empty");
    const generated = Date.parse(data.generatedAt);
    if (generated < publishedEditionTime)
      throw new Error("Published edition is older than the retained edition");
    const newerEdition = generated > publishedEditionTime;
    publishedEditionTime = generated;
    snapshot.generatedAt = data.generatedAt;
    publishedThumbnails = readPublishedThumbnails(data.thumbnails);
    localizedThumbnailResponseReceived = true;
    loadSuggestions();
    for (const { id } of publisherSources) {
      const next = data.sources[id];
      const previous = snapshot.sources[id];
      snapshot.sources[id] = next && (next.status === "success" || next.stories.length) ? next : { ...previous, status: "failure" };
    }
    if (newerEdition) savePublishedEditionCache(data);
    if (!swahiliEdition) includeEmbeddedHeadlines(snapshot.sources);
  } catch {
    localizedThumbnailResponseReceived = true;
    loadSuggestions();
    for (const { id } of publisherSources) snapshot.sources[id].status = "failure";
  }
}
async function loadLocalized() {
  if (loading) return;
  loading = true;
  lastAttempt = Date.now();
  loadStarted = performance.now();
  loadOutcome = "";
  loadStage = t("Loading news\u2026");
  feedTimings = {};
  feedback.textContent = t("Loading news\u2026");
  document.querySelectorAll(".story-list").forEach((list) => list.setAttribute("aria-busy", "true"));
  let redraw;
  try {
    const reader = swahiliEdition || publishedReader ? null : await import("./atomstr-reader.js?v=7f66eafeaf0f8a37");
    if (!snapshot) {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const initialSource = { stories: [], status: "loading", lastSuccessAt: null, attemptedAt: now, error: null };
      const retainedEdition = readPublishedEditionCache();
      if (retainedEdition) publishedEditionTime = Date.parse(retainedEdition.generatedAt);
      const sources2 = retainedEdition ? { ...Object.fromEntries(publisherSources.map((source) => [source.id, { ...initialSource, status: "failure" }])), ...retainedEdition.sources } : reader ? reader.cachedAtomstrSources(mirrorSources) : Object.fromEntries(publisherSources.map((source) => [source.id, { ...initialSource }]));
      for (const source of Object.values(sources2)) if (!retainedEdition) source.status = "loading";
      if (swahiliEdition) {
        const data = document.querySelector("#swahili-headlines");
        const collected = JSON.parse(data?.textContent || "{}");
        for (const source of collectedSwahiliPublishers) {
          const embedded = collected[source.id];
          const retained = sources2[source.id];
          if (embedded && (!retained.lastSuccessAt || embedded.lastSuccessAt && embedded.lastSuccessAt > retained.lastSuccessAt)) sources2[source.id] = embedded;
        }
      } else {
        includeEmbeddedHeadlines(sources2);
      }
      const retainedAt = retainedEdition?.generatedAt ?? (newestSourceSuccessAt(sources2) ? new Date(newestSourceSuccessAt(sources2)).toISOString() : (/* @__PURE__ */ new Date(0)).toISOString());
      const cachedStringer = publishedReader ? readPublishedSnapshotCache()?.sources.stringer : void 0;
      snapshot = { schemaVersion: 2, generatedAt: retainedAt, sources: { ...sources2, stringer: cachedStringer ?? initialSource } };
      if (retainedEdition) {
        publishedThumbnails = readPublishedThumbnails(retainedEdition.thumbnails);
        localizedThumbnailResponseReceived = true;
      }
      renderWorld();
      render();
    }
    const queueDraw = () => {
      if (!redraw) redraw = setTimeout(() => {
        redraw = void 0;
        renderWorld();
      }, 150);
    };
    await Promise.allSettled([
      publishedReader ? refreshPublishedHeadlines() : reader ? reader.readAtomstrSources({ sources: mirrorSources, previous: snapshot.sources, onUpdate(id, entry) {
        snapshot.sources[id] = entry;
        queueDraw();
      } }) : refreshSwahiliSource(snapshot.sources[swahiliPublisher.id]).then((entry) => {
        snapshot.sources[swahiliPublisher.id] = entry;
        queueDraw();
      }),
      (async () => {
        try {
          let original;
          if (relayConfig.enabled && !publishedReader) {
            const relay = await import("./relay-reader.js?v=7f66eafeaf0f8a37");
            const cached = relay.cachedRelaySnapshot(relayConfig);
            if (cached) {
              snapshot.sources.stringer = cached.sources.stringer;
              render();
            }
            original = await relay.readRelaySnapshot(relayConfig);
          } else if (publishedReader) {
            const published = await loadCdnSnapshot();
            if (!published) throw new Error("Unavailable collection");
            original = published;
          } else {
            const response = await fetch(new URL("./data/news.json", feedRoot), { cache: "no-cache", credentials: "omit", signal: AbortSignal.timeout(15e3) });
            if (!response.ok) throw new Error("Unavailable collection");
            original = applyContentPermissions2(validateSnapshot2(JSON.parse(await readResponseText(response))));
          }
          snapshot.sources.stringer = original.sources.stringer;
        } catch {
          snapshot.sources.stringer = { ...snapshot.sources.stringer, status: "failure" };
        }
        render();
      })()
    ]);
    const completedSources = [...publisherSources.map((source) => snapshot.sources[source.id]), snapshot.sources.stringer];
    const successfulSources = completedSources.filter((source) => source.status === "success").length;
    loadOutcome = successfulSources === 0 ? "Failed" : successfulSources === completedSources.length ? "Loaded" : "Partial";
    feedback.textContent = successfulSources === 0 ? t("The news collection is unavailable. We\u2019ll retry automatically.") : "";
  } catch {
    loadOutcome = "Failed";
    feedback.textContent = t("The news collection is unavailable. We\u2019ll retry automatically.");
  } finally {
    clearTimeout(redraw);
    loadDuration = performance.now() - loadStarted;
    loading = false;
    if (snapshot) render();
    else renderStatuses();
    finishStoryListLoad();
  }
}
function finishStoryListLoad() {
  document.querySelectorAll(".story-list").forEach((list) => list.setAttribute("aria-busy", "false"));
  requiredElement("#world-news").removeAttribute("data-initial-load");
}
var layoutObserver = new ResizeObserver(updateStoryVisibility);
layoutObserver.observe(requiredElement("#stringer-news"));
window.addEventListener("resize", updateStoryVisibility);
document.fonts.ready.then(updateStoryVisibility);
setInterval(() => {
  renderStatuses();
  if (!document.hidden && Date.now() - lastAttempt >= interval) load();
}, 3e4);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - lastAttempt >= interval) load();
});
if (publishedReader) searchImages2 = searchImages;
else if (localizedEdition) void import("./relay-reader.js?v=7f66eafeaf0f8a37").then((reader) => {
  searchImages2 = reader.searchImages;
  loadSuggestions();
}, () => suggestionQueue.clear());
if (initialStringerCount) {
  showingEmbeddedStringer = true;
  updateStoryVisibility();
  stringerList.removeAttribute("data-prerendered");
}
load();
export {
  castImageVote,
  connectNostr,
  detectNostr,
  findCommons,
  imageOptions,
  imageReview,
  loadSuggestions,
  publishCommons,
  renderWorld,
  skipImage,
  syncImages,
  undoImage
};
