"use strict";

const pumaInventory = window.pumaInventory;
const families = [
  ["corte", "Corte láser"],
  ["plegado", "Plegado"],
  ["estampado", "Estampado y punzonado"],
  ["soldadura", "Soldadura láser"],
  ["tubos", "Curvado y procesamiento de tubos"],
  ["inyeccion", "Inyección de plástico"],
  ["componentes", "Accesorios y componentes"],
  ["otros", "Otros procesos"]
];
const familyName = Object.fromEntries(families);
const profiles = {
  "linea-de-corte-y-punzonado": ["Integra la alimentación de chapa, el punzonado y el corte en una misma línea. Está pensada para piezas de chapa con perforaciones repetitivas.", "Podés comparar las configuraciones LF-CJ-700 y LF-CJ-1000 en la tabla técnica."],
  "linea-inteligente-de-corte-y-punzonado": ["Línea automatizada para cortar y punzonar chapa con alimentación integrada. Sirve para fabricar paneles y componentes repetitivos.", "Esta línea reúne dos operaciones de chapa en un solo flujo de producción."],
  "centro-de-plegado-con-brazo-de-prensado": ["Centro CNC de plegado con brazo de prensado y herramienta universal para conformar chapa con distintas geometrías.", "Mirá qué longitud de plegado se adapta a tus piezas en la tabla técnica."],
  "centro-de-plegado-con-sistema-de-succion": ["Centro de plegado LF-S-2100 con alimentación por ventosa. La ficha indica un área máxima de plegado de 2.100 × 1.500 mm.", "Las ventosas sujetan la chapa durante el posicionamiento. Contame las medidas de tu pieza y vemos la configuración."],
  "centro-de-solapa-tipo-ventosa": ["Centro de plegado automatizado con sujeción por ventosas para planchas y cambios de geometría entre lotes.", "Si fabricás lotes variados, contame cómo son tus solapas para revisar la configuración."],
  "centro-de-volteo-tipo-brazo-de-presion": ["Centro LF-P-2100 con alimentación por brazo de presión, para formar chapas con un área máxima indicada de 2.100 × 1.500 mm.", "El método de alimentación importa tanto como el tamaño de la chapa. Podés comparar esta ficha con la del centro por succión."],
  "maquina-plegadora-totalmente-electrica-con-servomotores": ["Plegadora CNC con accionamiento por servomotores. La serie incluye configuraciones de 35 y 60 toneladas y longitudes de plegado de 1.200 a 2.500 mm.", "Elegí la longitud de plegado y la fuerza según el espesor y la geometría de tu pieza."],
  "linea-de-produccion-de-corte-laser-para-materiales-en-bruto": ["Línea de producción para cortar chapa en bruto con alimentación y manipulación integradas.", "Contame cómo llega el material a tu planta para revisar el flujo de alimentación."],
  "linea-de-produccion-de-corte-laser-para-materiales-en-bruto-modelo-estandar": ["Modelo estándar de línea de corte láser para procesar chapa en bruto. La ficha reúne las configuraciones de la serie LF-SC.", "Podés comparar el formato de chapa y el espacio que necesita cada configuración."],
  "linea-de-produccion-flexible-de-corte-por-laser-con-tecnologia-maglev": ["Línea flexible para chapa con desplazamiento por levitación magnética y protección cerrada.", "Esta línea está pensada para combinar automatización y cambios de pieza en la misma célula."],
  "linea-de-produccion-flexible-para-corte-laser-de-materiales-acabados-modelo-estandar": ["Línea flexible estándar para cortar materiales acabados, con automatización del flujo de chapa.", "Si la chapa ya tiene terminación, indicá el acabado y las dimensiones al consultar."],
  "maquina-de-corte-laser-de-doble-fuente": ["Cortadora PHT2513 que combina fibra y CO₂ para trabajar metales y materiales no metálicos. La ficha incluye áreas de trabajo de 1.300 × 2.500 mm y 1.500 × 3.000 mm.", "La fibra y el CO₂ cubren materiales distintos. Decime cuáles trabajás para definir las fuentes y potencias adecuadas."],
  "maquina-de-corte-por-laser-con-mesas-de-trabajo-intercambiables": ["Cortadora de chapa con mesas de intercambio que permiten preparar una carga mientras se procesa otra.", "Si querés reducir las esperas entre chapas, mirá cómo se configura la mesa de intercambio."],
  "maquina-fibra-laser-de-corte-de-tubos": ["Cortadora láser de fibra para tubos y perfiles, con sujeción y alimentación dedicadas al mecanizado de secciones largas.", "Para elegir esta máquina, indicá los perfiles, diámetros o secciones y longitudes de tubo."],
  "maquina-fibra-laser-de-corte-para-chapas-planas": ["Máquina láser de fibra para cortes en chapa plana. Incluye tres tamaños de la serie LF-P-AE.", "Antes de elegir, compará el formato útil y decime qué espesores cortás más seguido."],
  "centro-de-soldadura-laser-interactiva-mediante-robot-inteligente": ["Centro robotizado con eje Z y mesa de doble rotación para posicionar piezas en distintos ángulos durante la soldadura.", "Si la pieza tiene cordones en varias caras, mostrámela para evaluar cómo posicionarla."],
  "centro-interactivo-de-soldadura-laser": ["Centro de soldadura láser LF-E-b-2111 para piezas de chapa, con estructura cerrada y control del proceso.", "Revisá el tamaño de tu pieza y su volumen de producción para evaluar esta célula."],
  "maquina-de-soldar-de-la-serie-inteligente": ["Equipo de la serie inteligente para soldadura láser de piezas metálicas, con modelos 1370 y 2070 en la ficha.", "Si tenés distintos tamaños de pieza, compará primero el recorrido de trabajo de cada modelo."],
  "soldadora-laser-manual": ["Soldadora láser manual con cabezal de mano para operar sobre piezas de geometrías variadas. La ficha incluye configuraciones de 1.500 y 2.000 W.", "Contame qué metales y espesores vas a unir y cómo es el acceso a la junta."]
};
const titleOverrides = {
  "maquina-fibra-laser-de-corte-para-chapas-planas": "Máquina láser de fibra para chapas planas",
  "maquina-fibra-laser-de-corte-de-tubos": "Máquina láser de fibra para corte de tubos",
  "centro-interactivo-de-soldadura-laser": "Centro interactivo de soldadura láser",
  "maquina-de-corte-laser-de-doble-fuente": "Máquina de corte láser de doble fuente"
};

function photosFor(folder, ids) {
  return ids.map((id) => "assets/" + folder + "/" + id + ".jpg");
}

function range(start, end) {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

const mainProducts = pumaInventory.products.map((item) => {
  const [description, guide] = profiles[item.id];
  const rows = item.rows.map((row) => [...row]);
  if (rows[0]?.[0] === "Mod elo") rows[0][0] = "Modelo";
  if (item.id === "maquina-de-corte-laser-de-doble-fuente") {
    rows.push(["Modelo", "PHT2513"], ["Tipo de láser", "Fibra + CO₂"], ["Áreas de trabajo", "1.300 × 2.500 mm / 1.500 × 3.000 mm"]);
  }
  return { ...item, rows, title: titleOverrides[item.id] || item.title, description, guide };
});

const additionalProducts = [
  {
    id: "plegadoras-hidraulicas", category: "plegado", title: "Plegadoras hidráulicas", photos: [],
    description: "Familia de plegadoras para conformado de chapa mediante accionamiento hidráulico. La configuración se define según la aplicación.",
    guide: "Para orientar tu consulta, indicá longitud de doblado, material y espesor de chapa."
  },
  {
    id: "corte-cabina", category: "corte", title: "Cortadora láser con cabina y doble mesa", photos: photosFor("cabina", range(1, pumaInventory.cabina)), light: true,
    description: "Cortadora láser de fibra con cabina de protección y doble mesa de intercambio para procesar chapa.",
    guide: "Si necesitás carga y descarga fuera de la zona de corte, consultame por esta configuración."
  },
  {
    id: "curvadoras-cnc", category: "tubos", title: "Curvadoras CNC serie SB", photos: photosFor("luke", range(1, 13)), light: true,
    description: "Máquinas de curvado de tubos con control CNC. El catálogo incluye configuraciones de distintos diámetros, ejes y radios de curva.",
    guide: "Para comparar modelos, pasame diámetro exterior, espesor, radio y geometría del tubo.",
    rows: [["Familias", "SB10CNC a SB219CNC según configuración"], ["Video", "89 CNC 2A"]]
  },
  {
    id: "curvadoras-nc", category: "tubos", title: "Curvadoras hidráulicas y NC", photos: photosFor("luke", range(14, 19)), light: true,
    description: "Curvadoras de tubos hidráulicas de uno o dos cabezales, con variantes de control NC para series repetitivas.",
    guide: "Si repetís la misma curva, veamos qué tipo de cabezal y control se adapta a la pieza.",
    rows: [["Modelos en demostración", "89 NC y SB114 NC"]]
  },
  {
    id: "formado-extremos", category: "tubos", title: "Formadoras de extremos de tubo", photos: photosFor("luke", range(20, 22)), light: true,
    description: "Equipos para modificar extremos de tubos, con configuraciones de cabezal único y equipos para extremos cónicos.",
    guide: "Mostrame el extremo que querés obtener para elegir la operación de conformado.",
    rows: [["Modelo destacado", "TM30NCX2H-3S"]]
  },
  {
    id: "sierras-tubos", category: "tubos", title: "Sierras y cortadoras de tubos", photos: photosFor("luke", range(23, 37)), light: true,
    description: "Sierras circulares y cortadoras hidráulicas, semiautomáticas y automáticas para tubos y perfiles, con variantes para aluminio.",
    guide: "Con el material, el perfil y el largo de corte podemos revisar tu configuración.",
    rows: [["Modelos de referencia", "HUS-355FA-CNC, 360-NFA, 325-FA CNC, 455-AL"]]
  },
  {
    id: "curvadoras-perfiles", category: "tubos", title: "Curvadoras de perfiles", photos: photosFor("luke", [38]), light: true,
    description: "Maquinaria para conformar perfiles y lograr curvaturas en distintas secciones.",
    guide: "Indicá la sección y el radio final del perfil que querés curvar."
  },
  {
    id: "curvadoras-modelos-nuevos", category: "tubos", title: "Curvadoras CNC de nueva generación", photos: photosFor("luke", range(39, 49)), light: true,
    description: "Serie de curvadoras con modelos CNC20, CNC25, CNC38, CNC50, CNC65, CNC80 y CNC100.",
    guide: "Revisemos el diámetro y espesor de tus tubos para ubicar el modelo dentro de la serie."
  },
  {
    id: "inyectoras-remanufacturadas", category: "inyeccion", title: "Inyectoras de plástico remanufacturadas", photos: photosFor("inyeccion", range(1, pumaInventory.wu)),
    description: "Máquinas de moldeo por inyección que pasan por desmontaje, inspección, reacondicionamiento, actualización y pruebas. El material incluye una inyectora de 2.400 toneladas y opciones de menor potencia.",
    guide: "Contame qué pieza y qué polímero vas a moldear para orientar la selección de inyectora y auxiliares.",
    rows: [["Configuración destacada", "Inyectora de 2.400 toneladas"], ["Opciones de proyecto", "Moldes, brazos robóticos, sistemas servo y equipos auxiliares"]]
  },
  {
    id: "termocuplas", category: "componentes", title: "Termocuplas", photos: photosFor("termocuplas", [1]), light: true,
    description: "Sensores de temperatura con distintas longitudes de cable para seleccionar según el montaje.",
    guide: "Decime el tipo de sensor y la longitud de cable que necesitás.",
    rows: [["Longitudes documentadas", "40, 50, 60, 80, 90, 100, 120, 130, 140 y 150 cm"]]
  },
  {
    id: "soldadora-automatica-multieje", category: "soldadura", title: "Soldadora láser automática multieje", photos: photosFor("soldadora-automatica-multieje", range(1, 5)), light: true,
    description: "Sistema de soldadura láser de fibra con plataformas configurables de 3 a 6 ejes para cordones precisos y repetibles, incluso en piezas tridimensionales.",
    guide: "Contame las dimensiones de las piezas, los materiales y el volumen de producción para revisar la configuración de ejes.",
    rows: [["Movimiento", "3, 4, 5 o 6 ejes (opcional)"], ["Materiales documentados", "Acero al carbono, inoxidable, aluminio, galvanizado, latón y cobre"]]
  },
  {
    id: "soldadora-portatil-refrigerada-aire", category: "soldadura", title: "Soldadora láser portátil refrigerada por aire", photos: photosFor("soldadora-portatil-refrigerada-aire", [1]), light: true,
    description: "Equipo compacto de soldadura manual con refrigeración por aire, pensado para trabajos móviles y espacios de acceso reducido.",
    guide: "Indicá el espesor, el metal y si necesitás trasladar el equipo entre puestos de trabajo.",
    rows: [["Potencia documentada", "700–2.000 W"], ["Peso de referencia", "Fuente desde 23,5 kg; pistola desde 680 g"]]
  },
  {
    id: "soldadora-portatil-4en1-aire", category: "soldadura", title: "Soldadora portátil 4 en 1 refrigerada por aire", photos: photosFor("soldadora-portatil-4en1-aire", range(1, 5)), light: true,
    description: "Equipo portátil que reúne soldadura, corte, eliminación de óxido y limpieza de cordones. La refrigeración por aire evita un enfriador de agua externo.",
    guide: "Decime qué operaciones querés reunir y qué metales vas a procesar.",
    rows: [["Funciones", "Soldadura, corte, eliminación de óxido y limpieza de cordones"], ["Refrigeración", "Por aire"]]
  },
  {
    id: "soldadora-portatil-5en1", category: "soldadura", title: "Soldadora láser portátil 5 en 1", photos: photosFor("soldadora-portatil-5en1", range(1, 4)), light: true,
    description: "Sistema multifunción para soldadura, corte, remoción de óxido, limpieza de cordones y trabajo en chapas finas con bajo aporte térmico.",
    guide: "Contame el material, el espesor y qué funciones necesitás usar en el mismo equipo.",
    rows: [["Funciones", "Soldadura, corte, remoción de óxido, limpieza de cordones y chapas finas"]]
  },
  {
    id: "soldadora-qcw750-mesa-manual", category: "soldadura", title: "Soldadora QCW-750 de mesa y manual", photos: photosFor("soldadora-qcw750-mesa-manual", [1]), light: true,
    description: "Soldadora de fibra pulsada QCW con dos modos de trabajo: manual y de sobremesa. Su bajo aporte térmico resulta adecuado para metales delgados y letras corpóreas.",
    guide: "Para revisar esta opción, indicá el tipo de pieza y si preferís soldar a mano o con apoyo de mesa.",
    rows: [["Potencia máxima", "750 W"], ["Modos", "Manual y de mesa"], ["Refrigeración", "Por agua"]]
  },
  {
    id: "soldadora-letras-aluminio", category: "soldadura", title: "Soldadora láser para letras de aluminio", photos: photosFor("soldadora-letras-aluminio", range(1, 3)), light: true,
    description: "Equipo compacto de sobremesa para letras corpóreas, señalización, cajas de luz y piezas publicitarias metálicas, con un acabado de soldadura limpio.",
    guide: "Compartí el material y el tamaño de las letras o piezas que fabricás.",
    rows: [["Aplicaciones", "Letras de aluminio e inoxidable, rótulos, cajas de luz y productos publicitarios"]]
  },
  {
    id: "soldadora-robotizada-6-ejes", category: "soldadura", title: "Soldadora láser robotizada de 6 ejes", photos: photosFor("soldadora-robotizada-6-ejes", range(1, 4)), light: true,
    description: "Célula de soldadura láser de fibra con robot industrial de seis ejes para piezas metálicas complejas, cordones 3D y producción repetitiva.",
    guide: "Indicá la geometría de las piezas, materiales y ritmo de producción para evaluar la integración.",
    rows: [["Robot", "6 ejes"], ["Aplicaciones documentadas", "Automoción, chapa, maquinaria, mobiliario y equipos agrícolas"]]
  },
  {
    id: "soldadora-yag-joyeria", category: "soldadura", title: "Soldadora láser YAG para joyería", photos: photosFor("soldadora-yag-joyeria", range(1, 3)), light: true,
    description: "Equipo de pulsos para fabricación y reparación de joyas, con visualización por microscopio y cámara CCD para trabajar sobre piezas pequeñas.",
    guide: "Contame qué metales y tamaños de piezas necesitás reparar o fabricar.",
    rows: [["Configuraciones", "150 W de mesa con refrigeración por aire; 200 W vertical con refrigeración por agua"], ["Materiales documentados", "Oro, plata y metales de joyería"]]
  },
  {
    id: "soldadora-qcw-mini", category: "soldadura", title: "Mini soldadora láser QCW", photos: photosFor("soldadora-qcw-mini", range(1, 2)), light: true,
    description: "Soldadora QCW compacta y portátil para piezas pequeñas, chapas finas, señalética y trabajos de precisión.",
    guide: "Indicá espesor, material y tamaño de la pieza para revisar si el formato mini se adapta al trabajo.",
    rows: [["Espesores indicados", "0,3–1,5 mm"], ["Refrigeración", "Por aire"]]
  },
  {
    id: "soldadora-portatil-4en1-agua", category: "soldadura", title: "Soldadora portátil 4 en 1 refrigerada por agua", photos: photosFor("soldadora-portatil-4en1-agua", range(1, 2)), light: true,
    description: "Equipo portátil con cuatro funciones para procesar metales y refrigeración por agua para mantener un funcionamiento estable en jornadas de trabajo prolongadas.",
    guide: "Comentame el tiempo de operación esperado, las funciones y los metales de tu aplicación.",
    rows: [["Funciones", "Soldadura, corte, eliminación de óxido y limpieza de cordones"], ["Refrigeración", "Por agua"]]
  },
  {
    id: "soldadora-qcw-750", category: "soldadura", title: "Soldadora de fibra QCW de 750 W", photos: photosFor("soldadora-qcw-750", range(1, 4)), light: true,
    description: "Equipo compacto de soldadura por pulsos para chapas finas y componentes metálicos de precisión, con control térmico para ayudar a reducir la deformación.",
    guide: "Pasame el espesor, el tipo de unión y el material para orientar la configuración.",
    rows: [["Potencia máxima", "750 W"], ["Tecnología", "Láser de fibra de onda cuasicontinua (QCW)"], ["Refrigeración", "Por agua"]]
  }
];

const inquiryOnlyProducts = [
  ["masterbatch", "componentes", "Masterbatch", "Concentrados para formulaciones plásticas. Consultá por el polímero, la aplicación y la formulación requerida.", "Para orientar la consulta, indicá resina base y el efecto que buscás."],
  ["insertos", "componentes", "Insertos", "Insertos industriales según el material, la geometría y el montaje.", "Pasame las dimensiones y el material de tu aplicación."],
  ["repuestos-laser", "componentes", "Repuestos láser", "Consulta por repuestos y componentes para equipos láser.", "Indicá marca, modelo y referencia de la pieza que necesitás."],
  ["bimetal", "componentes", "Bimetal", "Material y componentes bimetálicos bajo consulta técnica.", "Contame qué función debe cumplir el componente y en qué condiciones trabaja."],
  ["corte-de-vidrio", "otros", "Equipos de corte de vidrio", "Consulta por configuración de equipos para corte de vidrio industrial.", "Indicá el tipo de vidrio, su espesor y el formato que querés cortar."],
  ["marcado-laser", "otros", "Marcado láser", "Equipos de marcado láser para proyectos de personalización industrial.", "Mostrame el material y el marcado que querés obtener."],
  ["limpieza-laser", "otros", "Limpieza láser", "Equipos de limpieza láser configurables según la superficie y el proceso.", "Decime qué material querés tratar y qué residuos necesitás retirar."]
].map(([id, category, title, description, guide]) => ({ id, category, title, description, guide, photos: [] }));

const allProducts = [...mainProducts, ...additionalProducts, ...inquiryOnlyProducts];
const productById = new Map(allProducts.map((product) => [product.id, product]));
const recommended = [
  "maquina-de-corte-por-laser-con-mesas-de-trabajo-intercambiables", "centro-de-plegado-con-brazo-de-prensado",
  "linea-inteligente-de-corte-y-punzonado", "centro-de-soldadura-laser-interactiva-mediante-robot-inteligente",
  "curvadoras-cnc", "inyectoras-remanufacturadas"
];
allProducts.sort((a, b) => (recommended.includes(a.id) ? recommended.indexOf(a.id) : 99) - (recommended.includes(b.id) ? recommended.indexOf(b.id) : 99));

const slides = [
  { heading: ["Corte láser", "industrial"], text: "Equipos de fibra y doble fuente para chapa, tubos y líneas de producción automatizadas.", puma: "Explorá conmigo nuestros equipos de corte láser.", product: recommended[0], category: "corte" },
  { heading: ["Plegado CNC", "de precisión"], text: "Centros automatizados y plegadoras para dar forma a la chapa en distintas geometrías.", puma: "Veamos qué centro de plegado se adapta a tus piezas.", product: recommended[1], category: "plegado" },
  { heading: ["Estampado", "y punzonado"], text: "Líneas integradas para alimentar, punzonar y cortar chapa en un mismo proceso.", puma: "Te muestro cómo combinar el corte y el punzonado.", product: recommended[2], category: "estampado" },
  { heading: ["Soldadura", "láser"], text: "Desde equipos manuales hasta centros automatizados y robotizados para chapa.", puma: "Encontrá la soldadora que va con tu forma de trabajar.", product: recommended[3], category: "soldadura" },
  { heading: ["Curvado de", "tubos CNC"], text: "Curvadoras para fabricar piezas y estructuras tubulares con precisión repetible.", puma: "Con esta curvadora damos forma a tubos para distintos sectores industriales.", product: "curvadoras-cnc", category: "tubos" },
  { heading: ["Inyección", "de plástico"], text: "Inyectoras remanufacturadas para producir piezas plásticas con configuraciones adaptadas a cada proceso.", puma: "Te cuento qué tener en cuenta para elegir una inyectora para tu producción.", product: "inyectoras-remanufacturadas", category: "inyeccion" },
  { heading: ["Componentes", "industriales"], text: "Repuestos e insumos seleccionados para acompañar el funcionamiento de tus equipos.", puma: "También te acompaño con componentes y repuestos para el trabajo diario.", product: "termocuplas", category: "componentes" }
];

const processes = [
  ["Corte de chapa", "Máquinas y líneas de fibra láser", "corte", "maquina-fibra-laser-de-corte-para-chapas-planas", 2],
  ["Plegado de precisión", "Centros CNC y plegadoras", "plegado", "centro-de-plegado-con-brazo-de-prensado", 3],
  ["Unión de piezas", "Soldadura manual y robotizada", "soldadura", "centro-de-soldadura-laser-interactiva-mediante-robot-inteligente", 2],
  ["Procesamiento de tubos", "Curvado, corte y conformado", "tubos", "curvadoras-cnc", 3]
];

const videos = [
  "Recorrido por la fábrica", "Máquinas en funcionamiento", "Plegado de chapa", "Procesamiento de chapa",
  "Soldadura automatizada", "Soldadura robotizada · demostración 1", "Soldadura robotizada · demostración 2",
  "Procesamiento en celda", "Demostración industrial · archivo HEVC", "Centro de plegado en funcionamiento",
  "Línea automatizada · demostración 1", "Línea automatizada · demostración 2", "Curvadora 89 CNC 2A",
  "Curvadora de tubos 89 NC", "Curvadora SB114 NC"
];
