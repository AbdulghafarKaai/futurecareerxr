/**
 * assets.js — نظام إدارة الأصول (Asset Management System)
 * ---------------------------------------------------------
 * وحدة مركزية لإدارة جميع أصول المشروع (نماذج GLB/GLTF، صور، أيقونات، فيديو).
 *
 * المسؤوليات:
 *   - "سجل الأصول" (MODEL_MANIFEST): يربط كل جسم تفاعلي في الغرف بملف
 *     النموذج ثلاثي الأبعاد الخاص به، مع مقاس الهدف والدوران والإزاحة.
 *   - التحميل التلقائي لكل النماذج عبر GLTFLoader.
 *   - ضبط الحجم تلقائياً (حسب أكبر بُعد)، ووضع النموذج على الأرض بشكل طبيعي.
 *   - تفعيل الظلال وتحسين الأداء لكل شبكة (Mesh) داخل النموذج.
 *   - في حال فشل تحميل نموذج: يبقى الشكل البديل (placeholder) ظاهراً،
 *     ويُطبع تحذير في وحدة تحكم المتصفح، ويستمر تحميل بقية الأصول.
 *
 * لإضافة نموذج جديد: ضع الملف في المجلد المناسب داخل assets/models/
 * ثم أضف سطراً واحداً في MODEL_MANIFEST أدناه — لا حاجة لتعديل script.js.
 */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// جذر مجلد الأصول (نسبي إلى index.html)
export const ASSET_ROOT = "assets/";

// -----------------------------------------------------------------------
// سجل النماذج ثلاثية الأبعاد
// المفتاح الأول = معرف الغرفة (categoryId)، والثاني = معرف الجسم (objectId).
//   path       : مسار ملف .glb
//   targetSize : أكبر بُعد مطلوب للنموذج بالمتر (يُحسب مقياس التصغير تلقائياً)
//   rotY       : دوران حول المحور الرأسي (بالراديان) ليواجه النموذج الزائر
//   yOffset    : رفع إضافي عن الأرض (مثلاً للأجسام المعروضة على منصة)
// -----------------------------------------------------------------------
export const MODEL_MANIFEST = {
  renewable_energy: {
    // اللوح الشمسي: yOffset سالب يُنزل النموذج حتى يستقر على الأرض مباشرة
    // (لأن قاعدة/حامل النموذج ترفعه بصرياً). زِد السالب لمزيد من الإنزال.
    solar_panel: { path: "assets/models/renewable/solar_panel.glb", targetSize: 3.2, rotY: 0, yOffset: -0.5 },
    wind_turbine: { path: "assets/models/renewable/wind_turbine.glb", targetSize: 6.0, rotY: 0, yOffset: 0 },
    battery_storage: { path: "assets/models/renewable/battery_storage.glb", targetSize: 3.0, rotY: 0, yOffset: 0 },
    transformer: { path: "assets/models/renewable/transformer.glb", targetSize: 2.6, rotY: 0, yOffset: 0 },
    control_room: { path: "assets/models/renewable/control_room.glb", targetSize: 4.5, rotY: Math.PI, yOffset: 0 },
  },
  artificial_intelligence: {
    robot: { path: "assets/models/ai/robot.glb", targetSize: 2.0, rotY: 0, yOffset: 0 },
    gpu_server: { path: "assets/models/ai/gpu_server.glb", targetSize: 2.4, rotY: 0, yOffset: 0 },
    autonomous_vehicle: { path: "assets/models/ai/autonomous_vehicle.glb", targetSize: 3.0, rotY: Math.PI / 2, yOffset: 0 },
    xr_headset: { path: "assets/models/ai/xr_headset.glb", targetSize: 0.9, rotY: 0, yOffset: 1.1 },
    // نموذجان جديدان (رفعهما المستخدم) يحلّان محل الشكلين البديلين تلقائياً:
    // محطة عمل المطورين — مكتب بشاشات وحاسب؛ الشاشة تواجه مدخل الغرفة (‎-X‎).
    // إن ظهرت المحطة وظهرها للزائر، غيّر rotY إلى Math.PI / 2.
    workstation: { path: "assets/models/ai/workstation.glb", targetSize: 2.2, rotY: -Math.PI / 2, yOffset: 0 },
    // مجسم الشبكة العصبية — طبقات ممتدة على المحور Z تُرى جانبياً من ممر الغرفة،
    // مرفوع قليلاً عن الأرض ليظهر كمجسم معروض لا كجسم ملقى.
    neural_network: { path: "assets/models/ai/neural_network.glb", targetSize: 4.2, rotY: 0, yOffset: 0.6 },
  },
  // نماذج GLB حقيقية لغرفة الروبوتات الجراحية (تحل محل الأشكال الإجرائية
  // تلقائياً بمجرد اكتمال التحميل — نفس آلية بقية الغرف).
  surgical_robotics: {
    surgical_robot: { path: "assets/models/surgical/surgical_robot.glb", targetSize: 2.6, rotY: 0, yOffset: 0 },
    operating_table: { path: "assets/models/surgical/operating_table.glb", targetSize: 2.4, rotY: 0, yOffset: 0 },
    // الشاشات الطبية وكاميرا المنظار: كلاهما موضوع فوق منصة عرض (تُبنى في
    // script.js بنفس ارتفاع yOffset) حتى يصبح الجهاز بمستوى نظر الزائر
    // (طول الزائر PLAYER_HEIGHT = 1.7م).
    medical_monitors: { path: "assets/models/surgical/medical_monitors.glb", targetSize: 2.0, rotY: 0, yOffset: 1.0 },
    endoscopic_camera: { path: "assets/models/surgical/endoscopic_camera.glb", targetSize: 1.2, rotY: 0, yOffset: 0.85 },
    control_console: { path: "assets/models/surgical/control_console.glb", targetSize: 1.8, rotY: 0, yOffset: 0 },
    // الأدوات الجراحية الدقيقة: نموذج ممتد ومنخفض — كُبِّر ليكون واضحاً.
    instrument_table: { path: "assets/models/surgical/instrument_table.glb", targetSize: 2.4, rotY: 0, yOffset: 0 },
  },
};

// نموذج خريطة المملكة العربية السعودية — يُستخدم كأيقونة لكل أكشاك
// "الرؤية المستقبلية" في الغرف الثلاث (بحسب طلب المشروع).
export const PERSPECTIVE_ICON_MODEL = { path: "assets/models/saudi_arabia.glb", targetSize: 2.2 };

// نموذج المساعد الذكي الإنساني «سعود» المرافق — النموذج الذي رفعه المستخدم
// (روبوت كرتوني - cartoon_robot). القياس هنا بالارتفاع فقط (sizeAxis: "y")
// بحيث يطابق طول المرافق طول الزائر تماماً (PLAYER_HEIGHT في script.js =
// 1.7م)، بصرف النظر عن اتساع وضعية النموذج أو ذراعيه.
// ملاحظة: rotY يضبط الاتجاه الذي "يُعتبر" أمام النموذج داخل منطق الدوران في
// script.js (updateAriaCompanion يواجه به الزائر تلقائياً). إن ظهر المرافق
// وهو يدير ظهره للزائر بدل وجهه، غيّر القيمة إلى 0 بدل Math.PI (أو جرّب
// Math.PI / 2 أو -Math.PI / 2 حسب اتجاه النموذج الأصلي في ملف GLB).
export const ARIA_COMPANION_MODEL = {
  path: "assets/models/companion/aria_companion.glb",
  targetSize: 1.7,
  sizeAxis: "y",
  rotY: Math.PI,
};

// -----------------------------------------------------------------------
// سجل الصور — تُستخدم في بطاقات المعلومات (النوافذ المنبثقة) وكملصقات
// جدارية / شاشات عرض رقمية داخل الغرف. تُعرض الصور مع الحفاظ على نسبة
// الأبعاد تلقائياً (object-fit في CSS، وحساب النسبة في اللوحات الجدارية).
// -----------------------------------------------------------------------
export const OBJECT_IMAGES = {
  substation: "assets/images/renewable/substation.jpg",
  workstation: "assets/images/ai/workstation.jpg",
  neural_network: "assets/images/ai/neural_network.jpg",
};

// -----------------------------------------------------------------------
// معرض الصور لكل معروض (4 صور لكل جسم)
// ---------------------------------------------------------------------
// المصدر: ويكيميديا كومنز (Wikimedia Commons) — ملفات بتراخيص حرة
// (المشاع الإبداعي / الملكية العامة) آمنة من ناحية حقوق النشر.
//
// تُبنى الروابط عبر Special:FilePath مع تحديد العرض (width)، فيعيد الخادم
// نسخة مصغّرة مناسبة للعرض — أخف وأسرع من الصورة الأصلية (أداء أفضل).
// الصور تُحمَّل بكسل (lazy) عند فتح بطاقة المعروض فقط — لا شيء يُحمَّل مسبقاً.
//
// ترتيب الصور الأربع لكل جسم يتبع نفس المنطق:
//   1) الجهاز نفسه   2) تطبيق واقعي   3) الاستخدام العملي   4) بيئة عمل مهنية
//
// لتغيير أي صورة: بدّل اسم الملف (كما هو في كومنز) أو ضع مساراً محلياً
// داخل assets/images/ — كلاهما مدعوم.
// -----------------------------------------------------------------------
const COMMONS_FILE_PATH = "https://commons.wikimedia.org/wiki/Special:FilePath/";

/** يبني رابط صورة من ويكيميديا كومنز باسم الملف مع عرض مناسب. */
export function commonsImage(fileName, width = 900) {
  return `${COMMONS_FILE_PATH}${encodeURIComponent(fileName)}?width=${width}`;
}

export const OBJECT_GALLERIES = {
  // ---------------- غرفة هندسة الطاقة المتجددة ----------------
  solar_panel: [
    { src: commonsImage("Giant photovoltaic array.jpg"), caption: "الجهاز نفسه: مصفوفة ألواح كهروضوئية" },
    { src: commonsImage("Bruce A. Henry Solar Farm.jpg"), caption: "تطبيق واقعي: محطة طاقة شمسية واسعة النطاق" },
    { src: commonsImage("Installing Solar Panels (7336033672).jpg"), caption: "الاستخدام العملي: تركيب الألواح في الموقع" },
    { src: commonsImage("Solar panels on a roof.jpg"), caption: "بيئة مهنية: أنظمة شمسية على أسطح المباني" },
  ],
  wind_turbine: [
    { src: commonsImage("Barrow Offshore wind turbines NR.jpg"), caption: "الجهاز نفسه: توربينات رياح عملاقة" },
    { src: commonsImage("Windfarm off the Kent coast (26339012935).jpg"), caption: "تطبيق واقعي: مزرعة رياح بحرية" },
    { src: commonsImage("Attaching Turbine Blade - geograph.org.uk - 1007203.jpg"), caption: "الاستخدام العملي: تركيب شفرة التوربين" },
    { src: commonsImage("Installing Gearbox Assembly at Turbine No 11 - geograph.org.uk - 1007245.jpg"), caption: "بيئة مهنية: تركيب صندوق التروس والمولد" },
  ],
  battery_storage: [
    { src: commonsImage("BESS Rens.jpg"), caption: "الجهاز نفسه: حاوية تخزين بطاريات (BESS)" },
    { src: commonsImage("Applications of Household Solar Energy Storage Systems.jpg"), caption: "تطبيق واقعي: تخزين طاقة شمسية منزلية" },
    { src: commonsImage("Household battery storage.png"), caption: "الاستخدام العملي: وحدة تخزين متصلة بالشبكة" },
    { src: commonsImage("BESS (battery energy storage system).svg"), caption: "بيئة مهنية: مخطط منظومة تخزين الطاقة" },
  ],
  transformer: [
    { src: commonsImage("Elfmorgenbruch 220kV-Transformator.jpg"), caption: "الجهاز نفسه: محول قدرة بجهد 220 كيلوفولت" },
    { src: commonsImage("Transformator (ABB) in Umspannwerk - DSCF0998.JPG"), caption: "تطبيق واقعي: محول داخل محطة تحويل" },
    { src: commonsImage("Cooling fans in transformer.jpg"), caption: "الاستخدام العملي: منظومة تبريد المحول" },
    { src: commonsImage("Electricity Sub-Station AC Transformer.jpg"), caption: "بيئة مهنية: محولات شبكة التوزيع" },
  ],
  substation: [
    { src: "assets/images/renewable/substation.jpg", caption: "الجهاز نفسه: محطة كهربائية فرعية" },
    { src: commonsImage("Substation at sunset 2017.jpg"), caption: "تطبيق واقعي: ربط التوليد بالشبكة الوطنية" },
    { src: commonsImage("Switchgear HV.jpg"), caption: "الاستخدام العملي: قواطع ومفاتيح الجهد العالي" },
    { src: commonsImage("Outdoor power substation.jpg"), caption: "بيئة مهنية: ساحة محطة فرعية خارجية" },
  ],
  control_room: [
    { src: commonsImage("Power plant control room.jpg"), caption: "الجهاز نفسه: غرفة تحكم محطة توليد" },
    { src: commonsImage("Altbach Power Plant Control Room.JPG"), caption: "تطبيق واقعي: مراقبة الإنتاج لحظياً" },
    { src: commonsImage("NEWater S.C.A.D.A. room.jpg"), caption: "الاستخدام العملي: منظومة SCADA للتحكم" },
    { src: commonsImage("ESOC control room ESA382584.jpg"), caption: "بيئة مهنية: مركز عمليات وتحكم متقدم" },
  ],

  // ---------------- غرفة الذكاء الاصطناعي ----------------
  robot: [
    { src: commonsImage("FANUC 6-axis welding robots.jpg"), caption: "الجهاز نفسه: ذراع روبوتية بستة محاور" },
    { src: commonsImage("Industrial-robots-21.jpg"), caption: "تطبيق واقعي: روبوتات في صناعة السيارات" },
    { src: commonsImage("FANUC Robot Assembly Demo.jpg"), caption: "الاستخدام العملي: تجميع دقيق مؤتمت" },
    { src: commonsImage("Motoman Industrie-Schweissroboter.jpg"), caption: "بيئة مهنية: خط إنتاج روبوتي" },
  ],
  gpu_server: [
    { src: commonsImage("Datacenter Server Racks (22370909788).jpg"), caption: "الجهاز نفسه: رفوف خوادم الحوسبة" },
    { src: commonsImage("Racks Amravati Data Center.jpg"), caption: "تطبيق واقعي: مركز بيانات يشغّل نماذج الذكاء الاصطناعي" },
    { src: commonsImage("Rear of rack at NERSC data center - closeup.jpg"), caption: "الاستخدام العملي: توصيل وتبريد الخوادم" },
    { src: commonsImage("Wikimedia Foundation Servers-8055 02.jpg"), caption: "بيئة مهنية: صالة خوادم عالية الأداء" },
  ],
  workstation: [
    { src: "assets/images/ai/workstation.jpg", caption: "الجهاز نفسه: محطة عمل مطوّر" },
    { src: commonsImage("A Programmer's Workstation.JPG"), caption: "تطبيق واقعي: بيئة تطوير بشاشات متعددة" },
    { src: commonsImage("Developers working on the “Talk. They Hear You.” mobile app. (14442858918).jpg"), caption: "الاستخدام العملي: مطورون يبنون تطبيقاً" },
    { src: commonsImage("Django and Rails London meetup 1.jpg"), caption: "بيئة مهنية: فريق هندسة برمجيات" },
  ],
  autonomous_vehicle: [
    { src: commonsImage("Waymo self-driving car side view.gk.jpg"), caption: "الجهاز نفسه: مركبة ذاتية القيادة" },
    { src: commonsImage("Waymo Chrysler Pacifica in Los Altos, 2017.jpg"), caption: "تطبيق واقعي: أسطول نقل ذاتي في المدينة" },
    { src: commonsImage("Velodyne High-Def LIDAR.jpg"), caption: "الاستخدام العملي: حساس ليدار عالي الدقة" },
    { src: commonsImage("Inside the Google Autonomous Car (8392727865).jpg"), caption: "بيئة مهنية: اختبار أنظمة القيادة الذاتية" },
  ],
  xr_headset: [
    { src: commonsImage("Virtual Reality Headset Facebook Oculus Gamescom 2019 (48605799542).jpg"), caption: "الجهاز نفسه: نظارة واقع ممتد" },
    { src: commonsImage("MicrosoftHoloLensHeldInHand.JPG"), caption: "تطبيق واقعي: نظارة واقع معزز للحوسبة المكانية" },
    { src: commonsImage("Seabery AR Welding Simulator in use.jpg"), caption: "الاستخدام العملي: تدريب صناعي بالمحاكاة" },
    { src: commonsImage("ISS-50 Shane Kimbrough uses a virtual reality headset in the Destiny lab.jpg"), caption: "بيئة مهنية: استخدام الواقع الافتراضي في التدريب المتقدم" },
  ],
  neural_network: [
    { src: "assets/images/ai/neural_network.jpg", caption: "المفهوم نفسه: تمثيل بصري لشبكة عصبية" },
    { src: commonsImage("Artificial Neural Network Example.png"), caption: "تطبيق واقعي: بنية شبكة عصبية بطبقات" },
    { src: commonsImage("Example of a deep neural network.png"), caption: "الاستخدام العملي: شبكة عميقة متعددة الطبقات" },
    { src: commonsImage("Typical cnn.png"), caption: "بيئة مهنية: شبكة التفافية للتعرف على الصور" },
  ],

  // ---------------- غرفة الروبوتات الجراحية ----------------
  surgical_robot: [
    { src: commonsImage("Laproscopic Surgery Robot.jpg"), caption: "الجهاز نفسه: روبوت جراحي بأذرع متعددة" },
    { src: commonsImage("New Da Vinci Xi.jpg"), caption: "تطبيق واقعي: منظومة جراحة روبوتية حديثة" },
    { src: commonsImage("Chirurgien son robot da-vinci.JPG"), caption: "الاستخدام العملي: جراح يقود أذرع الروبوت" },
    { src: commonsImage("WBAMC first in DoD to use robot for surgery 160502-A-EK666-484.jpg"), caption: "بيئة مهنية: غرفة عمليات روبوتية" },
  ],
  operating_table: [
    { src: commonsImage("Operating room.jpg"), caption: "الجهاز نفسه: طاولة عمليات في غرفة جراحة" },
    { src: commonsImage("Cardiac operating room.jpg"), caption: "تطبيق واقعي: غرفة عمليات قلب مجهّزة" },
    { src: commonsImage("Mechelen AZ St Maarten operating theatre 02.jpg"), caption: "الاستخدام العملي: تجهيز وضعية المريض" },
    { src: commonsImage("Ipswich Hospital operating theatre, Queensland, 2022 05.jpg"), caption: "بيئة مهنية: غرفة عمليات حديثة" },
  ],
  surgical_lights: [
    { src: commonsImage("Operating Room Surgical Light During Plastic Surgery Procedure.jpg"), caption: "الجهاز نفسه: إضاءة جراحية بلا ظلال" },
    { src: commonsImage("Mechelen AZ St Maarten operating theatre 03.jpg"), caption: "تطبيق واقعي: إضاءة فوق منطقة الجراحة" },
    { src: commonsImage("US Navy 100620-N-4044H-158 Cmdr. Matthew T. Provencher performs surgery on the right tibia of a Cambodian patient aboard Mercy.jpg"), caption: "الاستخدام العملي: إضاءة الحقل الجراحي أثناء العملية" },
    { src: commonsImage("Ipswich Hospital operating theatre, Queensland, 2022 05.jpg"), caption: "بيئة مهنية: منظومة غرفة عمليات متكاملة" },
  ],
  medical_monitors: [
    { src: commonsImage("Vital signs monitor display.jpg"), caption: "الجهاز نفسه: شاشة مؤشرات حيوية" },
    { src: commonsImage("Patient lying in bed in intensive care unit of hospital with apparatuses and hemodialysis machine.jpg"), caption: "تطبيق واقعي: مراقبة المريض في العناية المركزة" },
    { src: commonsImage("Clinicians in Intensive Care Unit.jpg"), caption: "الاستخدام العملي: فريق طبي يتابع البيانات لحظياً" },
    { src: commonsImage("Cardiac operating room.jpg"), caption: "بيئة مهنية: شاشات غرفة العمليات" },
  ],
  endoscopic_camera: [
    { src: commonsImage("Custom made operating thoracoscope for endoscopic thoracic sympathectomy JMAS-03-132-g002.jpg"), caption: "الجهاز نفسه: منظار جراحي بعدسة وإضاءة" },
    { src: commonsImage("Endoscopy Surgery.jpg"), caption: "تطبيق واقعي: جراحة بالمنظار" },
    { src: commonsImage("Endoscopic Sinus Surgery.jpg"), caption: "الاستخدام العملي: تنظير دقيق داخل الجسم" },
    { src: commonsImage("Laparoscopic surgery in Afghanistan 141130-N-JY715-109.jpg"), caption: "بيئة مهنية: فريق جراحة المناظير" },
  ],
  control_console: [
    { src: commonsImage("Cmglee Cambridge Science Festival 2015 da Vinci.jpg"), caption: "الجهاز نفسه: وحدة تحكم الجراح" },
    { src: commonsImage("2023-09 - Robot chirurgien Da Vinci Xi - Centre hospitalier de Vesoul - 08.jpg"), caption: "تطبيق واقعي: وحدة تحكم في مستشفى" },
    { src: commonsImage("Air Force's first robotic surgery training course established at Keesler 161021-F-BD983-031.jpg"), caption: "الاستخدام العملي: تدريب الجراحين على الوحدة" },
    { src: commonsImage("Quirófano robótico.jpg"), caption: "بيئة مهنية: غرفة عمليات روبوتية متكاملة" },
  ],
  instrument_table: [
    { src: commonsImage("US Navy 060426-N-5174T-068 Hospital Corpsman 1st Class Cynthia Donaldson prepares surgical tools before an inguinal hernia repair in the operating room.jpg"), caption: "الجهاز نفسه: أدوات جراحية دقيقة معقّمة" },
    { src: commonsImage("Group of surgical instruments, used by Lister. Wellcome M0007773.jpg"), caption: "تطبيق واقعي: مجموعة أدوات جراحية" },
    { src: commonsImage("Surgical technicians' backstage work recognized 120911-F-ZC102-003.jpg"), caption: "الاستخدام العملي: تجهيز الأدوات قبل العملية" },
    { src: commonsImage("3-D Printed Patient-specific Cutting Guide (5190) (18492472605).jpg"), caption: "بيئة مهنية: تصنيع أدوات طبية دقيقة" },
  ],
};

// ملصقات جدارية لكل غرفة: { image, width } — الارتفاع يُحسب من نسبة أبعاد الصورة.
export const ROOM_POSTERS = {
  renewable_energy: [{ image: "assets/images/renewable/substation.jpg", width: 7 }],
  artificial_intelligence: [
    { image: "assets/images/ai/neural_network.jpg", width: 7 },
    { image: "assets/images/ai/workstation.jpg", width: 7 },
  ],
  surgical_robotics: [],
};

// -----------------------------------------------------------------------
// المُحمِّل — نسخة واحدة مشتركة من GLTFLoader مع ذاكرة تخزين مؤقت
// حتى لا يُحمَّل نفس الملف مرتين (مثل نموذج السعودية المكرر في 3 غرف).
// -----------------------------------------------------------------------
const gltfLoader = new GLTFLoader();
const modelCache = new Map(); // path -> Promise<THREE.Group>

/**
 * يُحمّل ملف GLB ويعيد Promise بمشهد النموذج (يُخزَّن مؤقتاً حسب المسار).
 */
export function loadModel(path) {
  if (!modelCache.has(path)) {
    modelCache.set(
      path,
      new Promise((resolve, reject) => {
        gltfLoader.load(
          path,
          (gltf) => resolve(gltf.scene),
          undefined,
          (error) => reject(error)
        );
      })
    );
  }
  // نعيد نسخة (clone) في كل مرة حتى يمكن استخدام النموذج في أكثر من مكان.
  return modelCache.get(path).then((scene) => scene.clone(true));
}

/**
 * يُطبِّع النموذج: يضبط حجمه (حسب أكبر بُعد افتراضياً، أو حسب الارتفاع
 * فقط إن كان sizeAxis="y" — مفيد للمرافق الإنساني حتى يطابق طوله طول
 * الزائر تماماً بصرف النظر عن اتساع وضعية النموذج)، ويُمركِزه أفقياً،
 * ويضعه فوق الأرض مباشرة، ويفعّل الظلال. تُعاد مجموعة (Group) جاهزة
 * للإضافة إلى المشهد عند الموضع المطلوب.
 */
export function normalizeModel(model, { targetSize = 2, rotY = 0, yOffset = 0, sizeAxis = "max" } = {}) {
  // 1) حساب الصندوق المحيط لتحديد مقياس التصغير/التكبير المناسب.
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  const dim = sizeAxis === "y" ? size.y : Math.max(size.x, size.y, size.z);
  const scale = targetSize / (dim || 1);
  model.scale.setScalar(scale);

  // 2) إعادة حساب الصندوق بعد التحجيم ثم تمركز النموذج فوق نقطة الأصل.
  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= scaledBox.min.y; // قاع النموذج يلامس الأرض تماماً
  model.position.y += yOffset;

  // 3) تفعيل الظلال وتحسين الأداء لكل شبكة داخل النموذج.
  model.updateMatrixWorld(true);
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = true; // تخطي رسم ما هو خارج مجال الرؤية
      if (child.material) {
        child.material.side = THREE.FrontSide; // رسم الوجه الأمامي فقط (أسرع)
      }
    }
    // تحسين مهم للأداء: النماذج المعروضة ثابتة ولا تُشغَّل حركاتها في
    // المشروع، وبعضها يحوي أكثر من مئة عقدة داخلية — تجميد مصفوفاتها
    // يوفّر إعادة حسابها كلها في كل إطار (توفير كبير في المعالج).
    if (child !== model) {
      child.updateMatrix();
      child.matrixAutoUpdate = false;
    }
  });

  // 4) لفّ النموذج داخل مجموعة مع الدوران المطلوب — يسهل تحريكها كوحدة واحدة.
  const wrapper = new THREE.Group();
  wrapper.rotation.y = rotY;
  wrapper.add(model);
  return wrapper;
}

/**
 * تحميل صورة كقوام (Texture) مع Promise — تُستخدم للملصقات الجدارية.
 */
const textureLoader = new THREE.TextureLoader();
export function loadTexture(path) {
  return new Promise((resolve, reject) => {
    textureLoader.load(path, resolve, undefined, reject);
  });
}
