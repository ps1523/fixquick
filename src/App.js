import { useState, useEffect } from "react";
import AdminDashboard from "./AdminPanel";
import { supabase, syncUsers, syncBookings, syncServices, syncNotifications, syncReviews, addUserToDb, upsertUserToDb, addBookingToDb, updateBookingStatusInDb, deleteBookingFromDb, deleteUserFromDb, addServiceToDb, deleteServiceFromDb, addNotificationToDb, markNotificationReadInDb, deleteNotificationFromDb, addReviewToDb, deleteReviewFromDb, onAuthStateChange, getCurrentUser, getCurrentSession, signOutUser } from './supabaseClient';
import ReviewForm from './ReviewForm';
import ServiceRating from './ServiceRating';
// ─── THEME DEFINITIONS ────────────────────────────────────────────────────────
export const THEMES = {
  dark: {
    font: "'Clash Display', 'Cabinet Grotesk', system-ui, sans-serif",
    body: "'Satoshi', 'DM Sans', system-ui, sans-serif",
    bg: "#020205",
    surface: "#0a0a14",
    card: "rgba(15, 15, 25, 0.7)",
    cardHover: "rgba(25, 25, 40, 0.9)",
    border: "rgba(0, 255, 255, 0.1)",
    borderHover: "rgba(0, 255, 255, 0.3)",
    primary: "#00f0ff",
    primaryDark: "#0099cc",
    accent: "#ff00e5",
    accentGlow: "rgba(255,0,229,0.4)",
    accentDim: "rgba(255,0,229,0.15)",
    text: "#ffffff",
    muted: "#8892b0",
    success: "#00ff9d",
    danger: "#ff3366",
    info: "#00f0ff",
    warn: "#ffb800",
  },
  light: {
    font: "'Clash Display', 'Cabinet Grotesk', system-ui, sans-serif",
    body: "'Satoshi', 'DM Sans', system-ui, sans-serif",
    bg: "#ffffff",
    surface: "#ffffff",
    card: "rgba(0, 102, 255, 0.04)",
    cardHover: "rgba(0, 102, 255, 0.08)",
    border: "rgba(0, 102, 255, 0.15)",
    borderHover: "rgba(0, 102, 255, 0.3)",
    primary: "#0052ff",
    primaryDark: "#0033cc",
    accent: "#ff5500",
    accentGlow: "rgba(255,85,0,0.25)",
    accentDim: "rgba(255,85,0,0.12)",
    text: "#001166",
    muted: "#0052ff",
    success: "#00cc44",
    danger: "#ff2233",
    info: "#0099ff",
    warn: "#ff9900",
  }
};

// Default G for backwards compatibility (light theme - vibrant)
const G = THEMES.light;

// Function to get theme colors
export const getTheme = (themeName = "light") => THEMES[themeName] || THEMES.light;

// ─── LANGUAGE TRANSLATIONS ───────────────────────────────────────────────────
export const LANGUAGES = {
  en: {
    name: "English",
    bookService: "Book a Service",
    myBookings: "My Bookings",
    reviews: "Reviews",
    profile: "Profile",
    selectService: "Select Service",
    yourName: "Your Name",
    mobileNumber: "Mobile Number",
    fullAddress: "Full Address",
    preferredDateTime: "Preferred Date & Time",
    describeProblem: "Describe Your Problem",
    confirmBooking: "Confirm Booking",
    myProfile: "My Profile",
    email: "Email",
    mobile: "Mobile",
    totalBookings: "Total Bookings",
    completed: "Completed",
    joinedSince: "Member since",
    noBookings: "No bookings yet",
    bookingConfirmed: "Booking confirmed!",
    fillAllFields: "Fill all required fields",
    talkToSomeone: "Talk to Someone",
    pricing: "Pricing",
    estimatedPrice: "Estimated base price",
    selectTimeSlot: "Select Time Slot",
    selectDays: "Select Number of Days",
    selectState: "Select State",
    selectCity: "Select City",
    duration: "Duration",
    services: "Services",
    home: "Home",
    logout: "Logout",
    login: "Login",
    signUp: "Sign Up Free",
    welcome: "Welcome",
    admin: "ADMIN",
    newUser: "New User?",
    password: "Password",
    firstName: "First Name",
    lastName: "Last Name",
    createAccount: "Create Account",
    alreadyHave: "Already have an account?",
    dashboard: "Dashboard",
    myServices: "My Services",
    history: "History",
    trustedPlatform: "Trusted Labour & Home Service Platform",
    bookSkilled: "Book Skilled Professionals At Your Doorstep",
    verified: "verified",
    professionals: "professionals",
    underTwoMin: "Book in under 2 minutes",
    withinTwentyFour: "service within 24 hours",
    noHidden: "No hidden charges",
    realReviews: "Real reviews from verified",
    whyUs: "Why FixQuick?",
    startingPrice: "Starting ₹",
    bookNow: "Book Now",
    selectLanguage: "Select Language",
    revenue: "Revenue",
    topServices: "Top Services",
    customerSatisfaction: "Satisfaction",
    avgRating: "Avg Rating",
    averageValue: "Average Value",
    cancelled: "Cancelled",
    pending: "Pending",
    confirmed: "Confirmed",
    done: "Done",
    notifications: "Notifications",
    bookingAccepted: "Booking Accepted",
    bookingRejected: "Booking Rejected",
    bookingCompleted: "Booking Completed",
    yourBooking: "Your booking",
    hasBeenAccepted: "has been accepted by admin",
    hasBeenRejected: "has been rejected by admin",
    hasBeenMarkedDone: "has been marked as done",
    markAsRead: "Mark as read",
    clear: "Clear",
    noNotifications: "No notifications yet",
    statusUpdated: "Status updated to",
  },
  hi: {
    name: "हिन्दी",
    bookService: "सेवा बुक करें",
    myBookings: "मेरी बुकिंग",
    reviews: "समीक्षाएं",
    profile: "प्रोफाइल",
    selectService: "सेवा चुनें",
    yourName: "आपका नाम",
    mobileNumber: "मोबाइल नंबर",
    fullAddress: "पूरा पता",
    preferredDateTime: "पसंदीदा तारीख और समय",
    describeProblem: "समस्या का विवरण दें",
    confirmBooking: "बुकिंग की पुष्टि करें",
    myProfile: "मेरी प्रोफाइल",
    email: "ईमेल",
    mobile: "मोबाइल",
    totalBookings: "कुल बुकिंग",
    completed: "पूर्ण",
    joinedSince: "सदस्य बने",
    noBookings: "अभी कोई बुकिंग नहीं",
    bookingConfirmed: "बुकिंग की पुष्टि हुई!",
    fillAllFields: "सभी आवश्यक क्षेत्र भरें",
    talkToSomeone: "किसी से बात करें",
    pricing: "कीमत",
    estimatedPrice: "अनुमानित आधार मूल्य",
    selectTimeSlot: "समय स्लॉट चुनें",
    selectDays: "दिनों की संख्या चुनें",
    selectState: "राज्य चुनें",
    selectCity: "शहर चुनें",
    duration: "अवधि",
    services: "सेवाएं",
    home: "होम",
    logout: "लॉगआउट",
    login: "लॉगिन",
    signUp: "मुफ्त में साइन अप करें",
    welcome: "स्वागत है",
    admin: "व्यवस्थापक",
    newUser: "नया उपयोगकर्ता?",
    password: "पासवर्ड",
    firstName: "पहला नाम",
    lastName: "अंतिम नाम",
    createAccount: "खाता बनाएं",
    alreadyHave: "पहले से खाता है?",
    dashboard: "डैशबोर्ड",
    myServices: "मेरी सेवाएं",
    history: "इतिहास",
    selectLanguage: "भाषा चुनें",
    revenue: "राजस्व",
    topServices: "शीर्ष सेवाएं",
    customerSatisfaction: "संतुष्टि",
    avgRating: "औसत रेटिंग",
    averageValue: "औसत मूल्य",
    cancelled: "रद्द",
    pending: "लंबित",
    confirmed: "पुष्ट",
    done: "पूर्ण",
  },
  es: {
    name: "Español",
    bookService: "Reservar un servicio",
    myBookings: "Mis reservas",
    reviews: "Reseñas",
    profile: "Perfil",
    selectService: "Seleccionar servicio",
    yourName: "Tu nombre",
    mobileNumber: "Número de móvil",
    fullAddress: "Dirección completa",
    preferredDateTime: "Fecha y hora preferidas",
    describeProblem: "Describe tu problema",
    confirmBooking: "Confirmar reserva",
    myProfile: "Mi perfil",
    email: "Correo electrónico",
    mobile: "Móvil",
    totalBookings: "Reservas totales",
    completed: "Completado",
    joinedSince: "Miembro desde",
    noBookings: "Sin reservas aún",
    bookingConfirmed: "¡Reserva confirmada!",
    fillAllFields: "Rellena todos los campos",
    talkToSomeone: "Habla con alguien",
    pricing: "Precios",
    estimatedPrice: "Precio base estimado",
    selectTimeSlot: "Seleccionar intervalo de tiempo",
    selectDays: "Seleccionar número de días",
    selectState: "Seleccionar estado",
    selectCity: "Seleccionar ciudad",
    duration: "Duración",
    services: "Servicios",
    home: "Inicio",
    logout: "Cerrar sesión",
    login: "Iniciar sesión",
    signUp: "Registrarse gratis",
    welcome: "Bienvenido",
    admin: "ADMIN",
    newUser: "¿Nuevo usuario?",
    password: "Contraseña",
    firstName: "Nombre",
    lastName: "Apellido",
    createAccount: "Crear cuenta",
    alreadyHave: "¿Ya tienes cuenta?",
    dashboard: "Panel de control",
    myServices: "Mis servicios",
    history: "Historial",
    selectLanguage: "Seleccionar idioma",
    revenue: "Ingresos",
    topServices: "Servicios principales",
    customerSatisfaction: "Satisfacción",
    avgRating: "Calificación promedio",
    averageValue: "Valor promedio",
    cancelled: "Cancelado",
    pending: "Pendiente",
    confirmed: "Confirmado",
    done: "Hecho",
    notifications: "Notificaciones",
    bookingAccepted: "Reserva Aceptada",
    bookingRejected: "Reserva Rechazada",
    bookingCompleted: "Reserva Completada",
    yourBooking: "Tu reserva",
    hasBeenAccepted: "ha sido aceptada por el administrador",
    hasBeenRejected: "ha sido rechazada por el administrador",
    hasBeenMarkedDone: "ha sido marcada como realizada",
    markAsRead: "Marcar como leído",
    clear: "Limpiar",
    noNotifications: "Sin notificaciones aún",
    statusUpdated: "Estado actualizado a",
  },
  fr: {
    name: "Français",
    bookService: "Réserver un service",
    myBookings: "Mes réservations",
    reviews: "Avis",
    profile: "Profil",
    selectService: "Sélectionner un service",
    yourName: "Votre nom",
    mobileNumber: "Numéro mobile",
    fullAddress: "Adresse complète",
    preferredDateTime: "Date et heure préférées",
    describeProblem: "Décrivez votre problème",
    confirmBooking: "Confirmer la réservation",
    myProfile: "Mon profil",
    email: "E-mail",
    mobile: "Mobile",
    totalBookings: "Réservations totales",
    completed: "Completed",
    joinedSince: "Membre depuis",
    noBookings: "Pas encore de réservations",
    bookingConfirmed: "Réservation confirmée!",
    fillAllFields: "Remplissez tous les champs",
    talkToSomeone: "Parler à quelqu'un",
    pricing: "Prix",
    estimatedPrice: "Prix de base estimé",
    selectTimeSlot: "Sélectionner une plage horaire",
    selectDays: "Sélectionner le nombre de jours",
    duration: "Durée",
    services: "Services",
    home: "Accueil",
    logout: "Se déconnecter",
    login: "Connexion",
    signUp: "S'inscrire gratuitement",
    welcome: "Bienvenue",
    admin: "ADMIN",
    newUser: "Nouvel utilisateur?",
    password: "Mot de passe",
    firstName: "Prénom",
    lastName: "Nom",
    createAccount: "Créer un compte",
    alreadyHave: "Vous avez déjà un compte?",
    dashboard: "Tableau de bord",
    myServices: "Mes services",
    history: "Historique",
    selectLanguage: "Sélectionner la langue",
    revenue: "Revenu",
    topServices: "Services principaux",
    customerSatisfaction: "Satisfaction",
    avgRating: "Note moyenne",
    averageValue: "Valeur moyenne",
    cancelled: "Annulé",
    pending: "En attente",
    confirmed: "Confirmé",
    done: "Terminé",
    notifications: "Notifications",
    bookingAccepted: "Réservation acceptée",
    bookingRejected: "Réservation rejetée",
    bookingCompleted: "Réservation terminée",
    yourBooking: "Votre réservation",
    hasBeenAccepted: "a été acceptée par l'administrateur",
    hasBeenRejected: "a été rejetée par l'administrateur",
    hasBeenMarkedDone: "a été marquée comme terminée",
    markAsRead: "Marquer comme lu",
    clear: "Effacer",
    noNotifications: "Pas encore de notifications",
    statusUpdated: "Statut mis à jour vers",
  },
  de: {
    name: "Deutsch",
    bookService: "Einen Service buchen",
    myBookings: "Meine Buchungen",
    reviews: "Bewertungen",
    profile: "Profil",
    selectService: "Service wählen",
    yourName: "Ihr Name",
    mobileNumber: "Handynummer",
    fullAddress: "Vollständige Adresse",
    preferredDateTime: "Bevorzugtes Datum und Zeit",
    describeProblem: "Beschreiben Sie Ihr Problem",
    confirmBooking: "Buchung bestätigen",
    myProfile: "Mein Profil",
    email: "E-Mail",
    mobile: "Mobil",
    totalBookings: "Gesamtbuchungen",
    completed: "Abgeschlossen",
    joinedSince: "Mitglied seit",
    noBookings: "Noch keine Buchungen",
    bookingConfirmed: "Buchung bestätigt!",
    fillAllFields: "Füllen Sie alle Felder aus",
    talkToSomeone: "Mit jemandem sprechen",
    pricing: "Preisgestaltung",
    estimatedPrice: "Geschätzter Grundpreis",
    selectTimeSlot: "Zeitfenster wählen",
    selectDays: "Anzahl der Tage wählen",
    duration: "Dauer",
    services: "Dienstleistungen",
    home: "Startseite",
    logout: "Abmelden",
    login: "Anmelden",
    signUp: "Kostenlos anmelden",
    welcome: "Willkommen",
    admin: "ADMIN",
    newUser: "Neuer Benutzer?",
    password: "Passwort",
    firstName: "Vorname",
    lastName: "Nachname",
    createAccount: "Konto erstellen",
    alreadyHave: "Haben Sie bereits ein Konto?",
    dashboard: "Dashboard",
    myServices: "Meine Dienste",
    history: "Verlauf",
    selectLanguage: "Sprache wählen",
    revenue: "Umsatz",
    topServices: "Top-Services",
    customerSatisfaction: "Zufriedenheit",
    avgRating: "Durchschnittliche Bewertung",
    averageValue: "Durchschnittswert",
    cancelled: "Storniert",
    pending: "Ausstehend",
    confirmed: "Bestätigt",
    done: "Erledigt",
  },
  pt: {
    name: "Português",
    bookService: "Reservar um serviço",
    myBookings: "Minhas reservas",
    profile: "Perfil",
    selectService: "Selecionar serviço",
    yourName: "Seu nome",
    mobileNumber: "Número de celular",
    fullAddress: "Endereço completo",
    preferredDateTime: "Data e hora preferidas",
    describeProblem: "Descreva seu problema",
    confirmBooking: "Confirmar reserva",
    myProfile: "Meu perfil",
    email: "Email",
    mobile: "Celular",
    totalBookings: "Total de reservas",
    completed: "Concluído",
    joinedSince: "Membro desde",
    noBookings: "Nenhuma reserva ainda",
    bookingConfirmed: "Reserva confirmada!",
    fillAllFields: "Preencha todos os campos",
    talkToSomeone: "Falar com alguém",
    pricing: "Preços",
    estimatedPrice: "Preço base estimado",
    selectTimeSlot: "Selecionar intervalo de tempo",
    selectDays: "Selecionar número de dias",
    duration: "Duração",
    services: "Serviços",
    home: "Início",
    logout: "Sair",
    login: "Entrar",
    signUp: "Inscrever-se gratuitamente",
    welcome: "Bem-vindo",
    admin: "ADMIN",
    newUser: "Novo usuário?",
    password: "Senha",
    firstName: "Primeiro nome",
    lastName: "Sobrenome",
    createAccount: "Criar conta",
    alreadyHave: "Já tem uma conta?",
    dashboard: "Painel",
    myServices: "Meus serviços",
    history: "Histórico",
    selectLanguage: "Selecionar idioma",
    revenue: "Receita",
    topServices: "Principais serviços",
    customerSatisfaction: "Satisfação",
    avgRating: "Classificação média",
    averageValue: "Valor médio",
    cancelled: "Cancelado",
    pending: "Pendente",
    confirmed: "Confirmado",
    done: "Concluído",
    notifications: "Notificações",
    bookingAccepted: "Reserva Aceita",
    bookingRejected: "Reserva Rejeitada",
    bookingCompleted: "Reserva Concluída",
    yourBooking: "Sua reserva",
    hasBeenAccepted: "foi aceita pelo administrador",
    hasBeenRejected: "foi rejeitada pelo administrador",
    hasBeenMarkedDone: "foi marcada como concluída",
    markAsRead: "Marcar como lido",
    clear: "Limpar",
    noNotifications: "Nenhuma notificação ainda",
    statusUpdated: "Status atualizado para",
  },
  bn: {
    name: "বাংলা",
    bookService: "সেবা বুক করুন",
    myBookings: "আমার বুকিং",
    profile: "প্রোফাইল",
    selectService: "সেবা নির্বাচন করুন",
    yourName: "আপনার নাম",
    mobileNumber: "মোবাইল নম্বর",
    fullAddress: "সম্পূর্ণ ঠিকানা",
    preferredDateTime: "পছন্দের তারিখ এবং সময়",
    describeProblem: "আপনার সমস্যা বর্ণনা করুন",
    confirmBooking: "বুকিং নিশ্চিত করুন",
    myProfile: "আমার প্রোফাইল",
    email: "ইমেল",
    mobile: "মোবাইল",
    totalBookings: "মোট বুকিং",
    completed: "সম্পূর্ণ",
    joinedSince: "থেকে সদস্য",
    noBookings: "এখনও কোন বুকিং নেই",
    bookingConfirmed: "বুকিং নিশ্চিত!",
    fillAllFields: "সমস্ত ক্ষেত্র পূরণ করুন",
    talkToSomeone: "কাউকে কথা বলুন",
    pricing: "মূল্য নির্ধারণ",
    estimatedPrice: "অনুমানিত মূল্য",
    selectTimeSlot: "সময় স্লট নির্বাচন করুন",
    selectDays: "দিনের সংখ্যা নির্বাচন করুন",
    duration: "সময়কাল",
    services: "সেবা",
    home: "বাড়ি",
    logout: "লগআউট",
    login: "লগইন",
    signUp: "বিনামূল্যে সাইন আপ করুন",
    welcome: "স্বাগতম",
    admin: "প্রশাসক",
    newUser: "নতুন ব্যবহারকারী?",
    password: "পাসওয়ার্ড",
    firstName: "প্রথম নাম",
    lastName: "শেষ নাম",
    createAccount: "অ্যাকাউন্ট তৈরি করুন",
    alreadyHave: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    dashboard: "ড্যাশবোর্ড",
    myServices: "আমার সেবা",
    history: "ইতিহাস",
    selectLanguage: "ভাষা নির্বাচন করুন",
    revenue: "রাজস্ব",
    topServices: "শীর্ষ সেবা",
    customerSatisfaction: "সন্তুষ্টি",
    avgRating: "গড় রেটিং",
    averageValue: "গড় মূল্য",
    cancelled: "বাতিল",
    pending: "মুলতুবি",
    confirmed: "নিশ্চিত",
    done: "সম্পন্ন",
  },
  ja: {
    name: "日本語",
    bookService: "サービスを予約",
    myBookings: "私の予約",
    profile: "プロフィール",
    selectService: "サービスを選択",
    yourName: "あなたの名前",
    mobileNumber: "携帯電話番号",
    fullAddress: "住所",
    preferredDateTime: "希望の日時",
    describeProblem: "問題を説明してください",
    confirmBooking: "予約を確認",
    myProfile: "マイプロフィール",
    email: "メール",
    mobile: "携帯",
    totalBookings: "予約総数",
    completed: "完了",
    joinedSince: "参加以来",
    noBookings: "まだ予約がありません",
    bookingConfirmed: "予約が確認されました!",
    fillAllFields: "すべてのフィールドに入力してください",
    talkToSomeone: "誰かと話す",
    pricing: "料金",
    estimatedPrice: "推定基本価格",
    selectTimeSlot: "時間帯を選択",
    selectDays: "日数を選択",
    duration: "期間",
    services: "サービス",
    home: "ホーム",
    logout: "ログアウト",
    login: "ログイン",
    signUp: "無料でサインアップ",
    welcome: "ようこそ",
    admin: "管理者",
    newUser: "新規ユーザー?",
    password: "パスワード",
    firstName: "名",
    lastName: "姓",
    createAccount: "アカウントを作成",
    alreadyHave: "既にアカウントをお持ちですか?",
    dashboard: "ダッシュボード",
    myServices: "マイサービス",
    history: "履歴",
    selectLanguage: "言語を選択",
    revenue: "収益",
    topServices: "トップサービス",
    customerSatisfaction: "満足度",
    avgRating: "平均評価",
    averageValue: "平均値",
    cancelled: "キャンセル",
    pending: "保留中",
    confirmed: "確認済み",
    done: "完了",
  },
  ta: {
    name: "தமிழ்",
    bookService: "சேவை முன்பதிவு செய்யவும்",
    myBookings: "என் முன்பதிவுகள்",
    profile: "சுயவிவரம்",
    selectService: "சேவை தேர்ந்தெடுக்கவும்",
    yourName: "உங்கள் பெயர்",
    mobileNumber: "மொபைல் எண்",
    fullAddress: "முழு முகவரி",
    preferredDateTime: "விரும்பிய தேதி மற்றும் நேரம்",
    describeProblem: "உங்கள் சிக்கலை விவரிக்கவும்",
    confirmBooking: "முன்பதிவு உறுதிப்படுத்தவும்",
    myProfile: "என் சுயவிவரம்",
    email: "மின்னஞ்சல்",
    mobile: "மொபைல்",
    totalBookings: "மொத்த முன்பதிவுகள்",
    completed: "முடிந்தது",
    joinedSince: "முதல் உறுப்பினர்",
    noBookings: "இன்னும் முன்பதிவுகள் இல்லை",
    bookingConfirmed: "முன்பதிவு உறுதிப்பட்டது!",
    fillAllFields: "அனைத்து தேவையான புலங்களை நிரப்பவும்",
    talkToSomeone: "யாருடன் பேசுங்கள்",
    pricing: "விலை நির்ধारணை",
    estimatedPrice: "மதிப்பிடப்பட்ட அடிப்படை விலை",
    selectTimeSlot: "நேர அட்டவணையைத் தேர்ந்தெடுக்கவும்",
    selectDays: "நாட்களின் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்",
    duration: "கால அவधि",
    services: "சேவைகள்",
    home: "வீடு",
    logout: "வெளியேறு",
    login: "உள்நுழைக",
    signUp: "இலவசம் பதிவு செய்யவும்",
    welcome: "வரவேற்கிறோம்",
    admin: "நிர்வாகி",
    newUser: "புதிய பயனர்?",
    password: "கடவுச்சொல்",
    firstName: "முதல் பெயர்",
    lastName: "கடைசி பெயர்",
    createAccount: "கணக்கு உருவாக்கவும்",
    alreadyHave: "ஏற்கனவே கணக்கு உள்ளதா?",
    dashboard: "டேஷ்போர்டு",
    myServices: "என் சேவைகள்",
    history: "வரலாறு",
    selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
    revenue: "வருவாய்",
    topServices: "சிறந்த சேவைகள்",
    customerSatisfaction: "திருப்தி",
    avgRating: "சராசரி மதிப்பீடு",
    averageValue: "சராசரி மதிப்பு",
    cancelled: "ரத்து செய்யப்பட்டது",
    pending: "நிலுவையில் உள்ளது",
    confirmed: "உறுதிப்படுத்தப்பட்டது",
    done: "முடிந்தது",
  },
  mr: {
    name: "मराठी",
    bookService: "सेवा बुक करा",
    myBookings: "माझी बुकिंग",
    profile: "प्रोफाइल",
    selectService: "सेवा निवडा",
    yourName: "तुमचे नाव",
    mobileNumber: "मोबाइल नंबर",
    fullAddress: "पूर्ण पत्ता",
    preferredDateTime: "पसंदीचा तारीख आणि वेळ",
    describeProblem: "तुमची समस्या वर्णन करा",
    confirmBooking: "बुकिंग कन्फर्म करा",
    myProfile: "माझी प्रोफाइल",
    email: "ईमेल",
    mobile: "मोबाइल",
    totalBookings: "एकूण बुकिंग",
    completed: "पूर्ण",
    joinedSince: "सदस्य असल्याने",
    noBookings: "अद्याप कोणतीही बुकिंग नाही",
    bookingConfirmed: "बुकिंग कन्फर्म झाली!",
    fillAllFields: "सर्व आवश्यक फील्ड भरा",
    talkToSomeone: "कोणाशिच बोला",
    pricing: "किंमत",
    estimatedPrice: "अनुमानित मूल्य",
    selectTimeSlot: "वेळ स्लॉट निवडा",
    selectDays: "दिनांची संख्या निवडा",
    duration: "कालावधी",
    services: "सेवा",
    home: "होम",
    logout: "लॉगआउट",
    login: "लॉगिन",
    signUp: "विनामूल्य साइन अप करा",
    welcome: "स्वागत आहे",
    admin: "प्रशासक",
    newUser: "नवीन वापरकर्ता?",
    password: "पासवर्ड",
    firstName: "नाव",
    lastName: "आडनाव",
    createAccount: "खाते तयार करा",
    alreadyHave: "आधीच खाते आहे?",
    dashboard: "डॅशबोर्ड",
    myServices: "माझ्या सेवा",
    history: "इतिहास",
    selectLanguage: "भाषा निवडा",
    revenue: "कमाई",
    topServices: "शीर्ष सेवा",
    customerSatisfaction: "समाधान",
    avgRating: "सरासरी रेटिंग",
    averageValue: "सरासरी मूल्य",
    cancelled: "रद्द केले",
    pending: "प्रलंबित",
    confirmed: "पुष्टी केली",
    done: "पूर्ण",
  },
  te: {
    name: "తెలుగు",
    bookService: "సేవ బుక్ చేయండి",
    myBookings: "నా బుకింగ్‌లు",
    profile: "ప్రొఫైల్",
    selectService: "సేవను ఎంచుకోండి",
    yourName: "మీ పేరు",
    mobileNumber: "మొబైల్ నంబర్",
    fullAddress: "పూర్తి చిరునామా",
    preferredDateTime: "ఇష్ట తేదీ మరియు సమయం",
    describeProblem: "మీ సమస్యను వివరించండి",
    confirmBooking: "బుకింగ్ నిర్ధారించండి",
    myProfile: "నా ప్రొఫైల్",
    email: "ఇమెయిల్",
    mobile: "మొబైల్",
    totalBookings: "మొత్తం బుకింగ్‌లు",
    completed: "పూర్తి",
    joinedSince: "నుండి సభ్యుడు",
    noBookings: "ఇంకా బుకింగ్‌లు లేవు",
    bookingConfirmed: "బుకింగ్ నిర్ధారించబడింది!",
    fillAllFields: "అన్ని అవసరమైన ఫీల్డ్‌లను పూరించండి",
    talkToSomeone: "ఎవరితో మాట్లాడండి",
    pricing: "ధర",
    estimatedPrice: "అంచనా ధర",
    selectTimeSlot: "సమయ స్లాట్ ఎంచుకోండి",
    selectDays: "రోజుల సంఖ్యను ఎంచుకోండి",
    duration: "కాలం",
    services: "సేవలు",
    home: "హోమ్",
    logout: "లాగ్‌అవుట్",
    login: "లాగిన్",
    signUp: "ఉచితంగా సైన్ అప్ చేయండి",
    welcome: "స్వాగతం",
    admin: "నిర్వాహకుడు",
    newUser: "కొత్త వినియోగదారు?",
    password: "పాస్‌వర్డ్",
    firstName: "మొదటి పేరు",
    lastName: "ఆఖరి పేరు",
    createAccount: "ఖాతా సృష్టించండి",
    alreadyHave: "ఇప్పటికే ఖాతా ఉందా?",
    dashboard: "డ్యాష్‌బోర్డ్",
    myServices: "నా సేవలు",
    history: "చరిత్ర",
    selectLanguage: "భాషను ఎంచుకోండి",
    revenue: "రాబడి",
    topServices: "ఉన్నత సేవలు",
    customerSatisfaction: "సంతృప్తి",
    avgRating: "సరాసరి రేటింగ్",
    averageValue: "సరాసరి విలువ",
    cancelled: "రద్దు చేయబడింది",
    pending: "పెండింగ్",
    confirmed: "నిర్ధారించబడింది",
    done: "పూర్తి",
  },
  ml: {
    name: "മലയാളം",
    bookService: "സേവനം ബുക്ക് ചെയ്യുക",
    myBookings: "എന്റെ ബുക്കിംഗുകൾ",
    profile: "പ്രൊഫൈൽ",
    selectService: "സേവനം തിരഞ്ഞെടുക്കുക",
    yourName: "നിങ്ങളുടെ പേര്",
    mobileNumber: "മൊബൈൽ നമ്പർ",
    fullAddress: "പൂർണ്ണ വിലാസം",
    preferredDateTime: "ആഗ്രഹിച്ച തീയതിയും സമയവും",
    describeProblem: "നിങ്ങളുടെ പ്രശ്നം വിവരിക്കുക",
    confirmBooking: "ബുക്കിംഗ് സ്ഥിരീകരിക്കുക",
    myProfile: "എന്റെ പ്രൊഫൈൽ",
    email: "ഇമെയിൽ",
    mobile: "മൊബൈൽ",
    totalBookings: "ആകെ ബുക്കിംഗുകൾ",
    completed: "പൂർത്തിയായി",
    joinedSince: "മുതൽ അംഗം",
    noBookings: "ഇതുവരെ ബുക്കിംഗുകൾ ഇല്ല",
    bookingConfirmed: "ബുക്കിംഗ് സ്ഥിരീകരിച്ചു!",
    fillAllFields: "എല്ലാ ആവശ്യമായ ഫീൽഡ് പൂരിപ്പിക്കുക",
    talkToSomeone: "ആരുമായി സംസാരിക്കുക",
    pricing: "വിലനിരൂപണം",
    estimatedPrice: "കണക്കാക്കിയ വില",
    selectTimeSlot: "സമയ സ്ലോട്ട് തിരഞ്ഞെടുക്കുക",
    selectDays: "ദിവസങ്ങളുടെ എണ്ണം തിരഞ്ഞെടുക്കുക",
    duration: "കാലാവധി",
    services: "സേവനങ്ങൾ",
    home: "ഹോം",
    logout: "ലോഗ് ഔട്ട് ചെയ്യുക",
    login: "ലോഗിൻ",
    signUp: "സ്വതന്ത്രമായി സൈൻ അപ്പ് ചെയ്യുക",
    welcome: "സ്വാഗതം",
    admin: "മന്ത്രി",
    newUser: "പുതിയ ഉപയോഗകർത്താവ്?",
    password: "പാസ്‌വേഡ്",
    firstName: "ആദ്യ നാം",
    lastName: "അവസാനം നാം",
    createAccount: "അക്കൗണ്ട് സൃഷ്ടിക്കുക",
    alreadyHave: "നിങ്ങൾക്കെ ഒരു അക്കൗണ്ട് ഉണ്ടോ?",
    dashboard: "ഡാഷ്‌ബോർഡ്",
    myServices: "എന്റെ സേവനങ്ങൾ",
    history: "ചരിത്രം",
    selectLanguage: "ഭാഷ തിരഞ്ഞെടുക്കുക",
    revenue: "വരുമാനം",
    topServices: "മികച്ച സേവനങ്ങൾ",
    customerSatisfaction: "സന്തുഷ്ടി",
    avgRating: "ശരാശരി റേറ്റിംഗ്",
    averageValue: "ശരാശരി മൂല്യം",
    cancelled: "റദ്ദ് ചെയ്തു",
    pending: "നിലപാട്",
    confirmed: "സ്ഥിരീകരിച്ചു",
    done: "പൂര്ത്തിയായി",
  },
  ar: {
    name: "العربية",
    bookService: "احجز خدمة",
    myBookings: "حجوزاتي",
    profile: "ملف تعريفي",
    selectService: "اختر الخدمة",
    yourName: "اسمك",
    mobileNumber: "رقم الهاتف المحمول",
    fullAddress: "العنوان الكامل",
    preferredDateTime: "التاريخ والوقت المفضل",
    describeProblem: "صف مشكلتك",
    confirmBooking: "تأكيد الحجز",
    myProfile: "ملفي الشخصي",
    email: "بريد إلكتروني",
    mobile: "الهاتف المحمول",
    totalBookings: "إجمالي الحجوزات",
    completed: "مكتمل",
    joinedSince: "عضو منذ",
    noBookings: "لا توجد حجوزات حتى الآن",
    bookingConfirmed: "تم تأكيد الحجز!",
    fillAllFields: "ملء جميع الحقول المطلوبة",
    talkToSomeone: "تحدث إلى شخص ما",
    pricing: "التسعير",
    estimatedPrice: "السعر المقدر",
    selectTimeSlot: "اختر فترة زمنية",
    selectDays: "اختر عدد الأيام",
    duration: "المدة",
    services: "الخدمات",
    home: "الصفحة الرئيسية",
    logout: "تسجيل الخروج",
    login: "تسجيل الدخول",
    signUp: "اشترك مجاناً",
    welcome: "أهلا وسهلا",
    admin: "المشرف",
    newUser: "مستخدم جديد؟",
    password: "كلمة المرور",
    firstName: "الاسم الأول",
    lastName: "الكنية",
    createAccount: "إنشاء حساب",
    alreadyHave: "هل لديك حساب بالفعل؟",
    dashboard: "لوحة التحكم",
    myServices: "خدماتي",
    history: "السجل",
    selectLanguage: "اختر اللغة",
    revenue: "الإيرادات",
    topServices: "أفضل الخدمات",
    customerSatisfaction: "الرضا",
    avgRating: "متوسط التصنيف",
    averageValue: "القيمة المتوسطة",
    cancelled: "ملغاة",
    pending: "قيد الانتظار",
    confirmed: "تم التأكيد",
    done: "تم",
  },
  zh: {
    name: "中文",
    bookService: "预订服务",
    myBookings: "我的预订",
    profile: "个人资料",
    selectService: "选择服务",
    yourName: "您的名字",
    mobileNumber: "手机号码",
    fullAddress: "完整地址",
    preferredDateTime: "首选日期和时间",
    describeProblem: "描述你的问题",
    confirmBooking: "确认预订",
    myProfile: "我的个人资料",
    email: "电子邮件",
    mobile: "手机",
    totalBookings: "总预订",
    completed: "已完成",
    joinedSince: "加入于",
    noBookings: "还没有预订",
    bookingConfirmed: "预订已确认!",
    fillAllFields: "填写所有必填字段",
    talkToSomeone: "与某人交谈",
    pricing: "定价",
    estimatedPrice: "估计价格",
    selectTimeSlot: "选择时间段",
    selectDays: "选择天数",
    duration: "持续时间",
    services: "服务",
    home: "首页",
    logout: "登出",
    login: "登录",
    signUp: "免费注册",
    welcome: "欢迎",
    admin: "管理员",
    newUser: "新用户?",
    password: "密码",
    firstName: "名字",
    lastName: "姓氏",
    createAccount: "创建账户",
    alreadyHave: "已经有账户？",
    dashboard: "仪表板",
    myServices: "我的服务",
    history: "历史",
    selectLanguage: "选择语言",
    revenue: "收入",
    topServices: "顶级服务",
    customerSatisfaction: "满意度",
    avgRating: "平均评分",
    averageValue: "平均值",
    cancelled: "已取消",
    pending: "待定",
    confirmed: "已确认",
    done: "完成",
  },
};

// ─── STATE & CITY MAPPING ─────────────────────────────────────────────────────
const STATE_CITIES = {
  "Andhra Pradesh": ["Hyderabad", "Vijayawada", "Visakhapatnam", "Tirupati"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Nagaon"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"],
  "Chhattisgarh": ["Raipur", "Bilaspur", "Durg", "Rajnandgaon"],
  "Goa": ["Panaji", "Margao", "Vasco", "Pernem"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  "Haryana": ["Faridabad", "Gurgaon", "Hisar", "Rohtak", "Karnal"],
  "Himachal Pradesh": ["Shimla", "Solan", "Kangra", "Mandi"],
  "Jharkhand": ["Ranchi", "Dhanbad", "Jamshedpur", "Giridih"],
  "Karnataka": ["Bengaluru", "Mysore", "Mangalore", "Hubli", "Belgaum"],
  "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Kannur"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad"],
  "Manipur": ["Imphal", "Bishnupur"],
  "Meghalaya": ["Shillong", "Tura"],
  "Mizoram": ["Aizawl", "Lunglei"],
  "Nagaland": ["Kohima", "Dimapur"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Raurkela", "Sambalpur"],
  "Punjab": ["Chandigarh", "Amritsar", "Ludhiana", "Jalandhar"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Ajmer", "Kota"],
  "Sikkim": ["Gangtok", "Pelling"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad"],
  "Tripura": ["Agartala", "Udaipur"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi", "Meerut", "Agra", "Noida"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Rishikesh", "Nainital"],
  "West Bengal": ["Kolkata", "Darjeeling", "Siliguri", "Asansol"],
};

// ─── INITIAL DATA ─────────────────────────────────────────────────────────────
const ADMIN_CREDS = { email: "admin@fixquick.in", password: "admin@123" };

const INITIAL_SERVICES = [
  { id: "s1", name: "Electrician", icon: "⚡", desc: "Wiring, fan & switch repair", base: 299, color: "#ffb347" },
  { id: "s2", name: "Plumber", icon: "🔧", desc: "Pipe, tap & drainage fix", base: 249, color: "#4a9eff" },
  { id: "s3", name: "Carpenter", icon: "🪚", desc: "Furniture & wood work", base: 349, color: "#a78bfa" },
  { id: "s4", name: "Painter", icon: "🎨", desc: "Wall & surface painting", base: 499, color: "#22d37a" },
  { id: "s5", name: "Cleaner", icon: "🧹", desc: "Deep home cleaning", base: 399, color: "#38bdf8" },
  { id: "s6", name: "AC Technician", icon: "❄️", desc: "AC install & repair", base: 599, color: "#60a5fa" },
  { id: "s7", name: "CCTV Installer", icon: "📷", desc: "Security camera setup", base: 799, color: "#fb7185" },
  { id: "s8", name: "Pest Control", icon: "🪲", desc: "Termite & pest removal", base: 449, color: "#34d399" },
  { id: "s9", name: "Appliance Repair", icon: "🔌", desc: "Washing machine, fridge etc.", base: 499, color: "#f472b6" },
  { id: "s10", name: "Gardener", icon: "🌱", desc: "Garden maintenance", base: 299, color: "#86efac" },
  { id: "s11", name: "Locksmith", icon: "🔐", desc: "Lock & key services", base: 399, color: "#fbbf24" },
  { id: "s12", name: "Plumbing Maintenance", icon: "🛠️", desc: "Regular maintenance", base: 199, color: "#818cf8" },
  { id: "s13", name: "Home Shifting", icon: "📦", desc: "Moving & packing services", base: 2499, color: "#f87171" },
  { id: "s14", name: "Laundry Services", icon: "👕", desc: "Dry cleaning & laundry", base: 149, color: "#06b6d4" },
  { id: "s15", name: "Massage Therapy", icon: "💆", desc: "Professional massage", base: 599, color: "#ec4899" },
];

const INITIAL_USERS = [
  { id: "u1", fname: "Demo", lname: "User", email: "user@demo.com", mobile: "9876543210", password: "demo123", joined: "Apr 8, 2026", address: "123 Main St", city: "Mumbai", state: "Maharashtra", pincode: "400001" },
];



// ─── CSS INJECTION ────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box;}
body{background:#ffffff;color:#001166;font-family:'DM Sans', system-ui, sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
input,select,textarea,button{font-family:'DM Sans', system-ui, sans-serif;}
::-webkit-scrollbar{width:8px;}
::-webkit-scrollbar-track{background:rgba(255,255,255,0.05);}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg, #0052ff 0%, #ff5500 100%);border-radius:4px;}
::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg, #0033cc 0%, #ff3300 100%);}

@keyframes fadeUp{from{opacity:0;transform:translateY(30px);}to{opacity:1;transform:translateY(0);}}
@keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes slideIn{from{opacity:0;transform:translateX(100px);}to{opacity:1;transform:translateX(0);}}
@keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,102,255,0.3),0 0 40px rgba(255,107,53,0.1);}50%{box-shadow:0 0 30px rgba(0,102,255,0.5),0 0 60px rgba(255,107,53,0.2);}}
@keyframes float{0%,100%{transform:translateY(0px);}50%{transform:translateY(-10px);}}
@keyframes pulse{0%,100%{opacity:1;}50%{opacity:.7;}}
@keyframes shimmer{0%{background-position:-200px 0;}100%{background-position:200px 0;}}
@keyframes toastIn{from{transform:translateY(20px) scale(.95);opacity:0;}to{transform:translateY(0) scale(1);opacity:1;}}
@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}

.animate-fadeup{animation:fadeUp .6s cubic-bezier(0.34, 1.56, 0.64, 1) both;}
.animate-fadein{animation:fadeIn .4s ease both;}
.animate-glow{animation:glow 3s ease-in-out infinite;}
.animate-float{animation:float 6s ease-in-out infinite;}
.page-wrap{animation:fadeIn .4s ease;}

/* GLASSMORPHISM COMPONENTS */
.glass{background:rgba(255,255,255,0.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);}
.glass-dark{background:rgba(0,0,0,0.3);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.05);}

/* MODERN RESPONSIVE DESIGN */
@media (max-width: 1024px) {
  nav { padding: 0 24px !important; }
  main { padding: 20px !important; }
  .service-grid { padding: 40px 20px !important; }
}
@media (max-width: 768px) {
  body { font-size: 14px; }
  nav { height: 56px !important; padding: 0 16px !important; }
  nav > div:first-child { font-size: 18px !important; }
  main { padding: 16px !important; }
  .service-grid { padding: 30px 16px !important; }
  .sidebar { width: 100% !important; max-width: none !important; border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.07) !important; padding: 12px 8px !important; display: flex; gap: 8px; overflow-x: auto; }
  .main-content { width: 100% !important; }
  .dashboard { display: block !important; }
  button { padding: 10px 14px !important; font-size: 12px !important; }
  input, select, textarea { padding: 10px 12px !important; font-size: 13px !important; }
  .nav-button { padding: 6px 12px !important; font-size: 12px !important; }
}
@media (max-width: 480px) {
  nav { padding: 0 12px !important; }
  nav > div:first-child { font-size: 14px !important; }
  main { padding: 10px 12px !important; }
  .service-grid { padding: 16px 10px !important; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)) !important; }
  .hero { padding: 40px 14px 60px !important; }
  .hero h1 { font-size: 22px !important; line-height: 1.2 !important; font-weight: 900 !important; }
  .hero p { font-size: 13px !important; }
  button { width: 100% !important; padding: 10px 12px !important; font-size: 12px !important; min-height: 44px !important; }
  .input-grid { grid-template-columns: 1fr !important; }
  .dashboard-grid { grid-template-columns: 1fr !important; }
  .stats-container { gap: 10px !important; }
}
`;



// ─── UTILS ────────────────────────────────────────────────────────────────────
const uid = () => "B" + String(Date.now()).slice(-5);
const storeGet = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } };
const storeSave = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ─── STYLE HELPERS ────────────────────────────────────────────────────────────
const s = {
  btn: (variant = "primary", size = "md", theme = "light") => {
    const themeColors = getTheme(theme);
    return {
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
      padding: size === "sm" ? "8px 18px" : size === "lg" ? "16px 40px" : "12px 24px",
      borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer", fontWeight: 700,
      fontSize: size === "sm" ? 13 : size === "lg" ? 16 : 15,
      transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", whiteSpace: "nowrap",
      backdropFilter: "blur(10px)",
      ...(variant === "primary" ? { 
        background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`, 
        color: "#fff", 
        boxShadow: `0 8px 32px rgba(0,102,255,0.4), 0 0 20px rgba(255,107,53,0.2)`,
        border: "1px solid rgba(255,255,255,0.2)"
      } :
        variant === "ghost" ? { background: "rgba(255,255,255,0.05)", border: `1px solid rgba(255,255,255,0.1)`, color: themeColors.text, backdropFilter: "blur(10px)" } :
        variant === "danger" ? { background: "linear-gradient(135deg, rgba(255,71,87,0.3) 0%, rgba(255,107,53,0.1) 100%)", color: themeColors.danger, border: `1px solid rgba(255,71,87,0.4)` } :
        variant === "success" ? { background: "linear-gradient(135deg, rgba(34,211,122,0.2) 0%, rgba(0,180,102,0.1) 100%)", color: themeColors.success, border: `1px solid rgba(34,211,122,0.3)` } :
        variant === "info" ? { background: "linear-gradient(135deg, rgba(74,158,255,0.2) 0%, rgba(0,102,255,0.1) 100%)", color: themeColors.info, border: `1px solid rgba(74,158,255,0.3)` } :
        { background: `rgba(255,255,255,0.05)`, color: themeColors.text, border: `1px solid rgba(255,255,255,0.1)`, backdropFilter: "blur(10px)" }),
    };
  },
  input: (focused = false, theme = "light") => {
    const themeColors = getTheme(theme);
    return {
      width: "100%", 
      background: focused ? "rgba(0,102,255,0.1)" : "rgba(255,255,255,0.05)",
      border: `1.5px solid ${focused ? themeColors.primary : "rgba(255,255,255,0.1)"}`,
      borderRadius: 12, 
      padding: "14px 16px", 
      color: "#001166",
      fontSize: 14,
      fontWeight: 600,
      outline: "none", 
      transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
      backdropFilter: "blur(10px)",
      boxShadow: focused ? `0 0 0 3px rgba(0,102,255,0.2), inset 0 1px 2px rgba(255,255,255,0.1)` : "inset 0 1px 2px rgba(255,255,255,0.05)",
    };
  },
  card: (hover = false) => ({
    background: `rgba(255,255,255,${hover ? '0.08' : '0.05'})`, 
    border: `1px solid rgba(255,255,255,${hover ? '0.15' : '0.1'})`,
    borderRadius: 16, 
    transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
    backdropFilter: "blur(20px)",
    boxShadow: hover ? "0 8px 32px rgba(0,102,255,0.15)" : "0 4px 16px rgba(0,0,0,0.1)"
  }),
  badge: (status) => {
    const map = { Pending: ["#ff6b35", "rgba(255,107,53,0.2)"], Confirmed: ["#4a9eff", "rgba(74,158,255,0.2)"], Done: ["#22d37a", "rgba(34,211,122,0.2)"], Cancelled: ["#ff4757", "rgba(255,71,87,0.2)"] };
    const [c, bg] = map[status] || ["#6b6b88", "rgba(255,255,255,0.1)"];
    return { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700, color: c, background: bg, backdropFilter: "blur(10px)", border: `1px solid ${c}40` };
  },
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
let _setToast = null;
const toast = (msg, type = "success") => _setToast?.({ msg, type, id: Date.now() });

function Toast() {
  const [t, setT] = useState(null);
  _setToast = setT;
  useEffect(() => { if (t) { const id = setTimeout(() => setT(null), 3200); return () => clearTimeout(id); } }, [t]);
  if (!t) return null;
  const colors = { success: "#22d37a", error: "#ff4757", info: "#4a9eff" };
  const bgGradient = { success: "rgba(34,211,122,0.9)", error: "rgba(255,71,87,0.9)", info: "rgba(74,158,255,0.9)" };
  const borderColor = colors[t.type];
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999, animation: "toastIn .35s cubic-bezier(0.34, 1.56, 0.64, 1)", display: "flex", alignItems: "center", gap: 12, background: `linear-gradient(135deg, ${bgGradient[t.type] || "#22d37a"} 0%, ${bgGradient[t.type] || "#22d37a"}80 100%)`, border: `1.5px solid ${borderColor}`, borderRadius: 14, padding: "14px 20px", boxShadow: `0 12px 40px ${borderColor}40, 0 0 20px ${borderColor}20, inset 0 1px 1px rgba(255,255,255,0.3)`, maxWidth: 340, backdropFilter: "blur(20px)" }}>
      <span style={{ fontSize: 20, animation: "glow .6s ease" }}>{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "#fff", letterSpacing: 0.3 }}>{t.msg}</span>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
function Nav({ page, user, onNav, onLogout, lang, setLang, theme, setTheme }) {
  const t = LANGUAGES[lang];
  const [langOpen, setLangOpen] = useState(false);
  const themeColors = getTheme(theme);

  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", height: 70, background: "linear-gradient(135deg, #0052ff 0%, #0066ff 25%, #ff6b35 75%, #ff8c5a 100%)", backdropFilter: "blur(20px)", borderBottom: `2px solid rgba(255,255,255,0.2)`, position: "sticky", top: 0, zIndex: 100, boxShadow: `0 4px 20px rgba(0,0,0,0.3)` }}>
      {/* Logo */}
      <div 
        style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 12,
          cursor: "pointer",
          transition: "all .3s ease"
        }}
        onClick={() => onNav("home")}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
      >
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: `linear-gradient(135deg, #ffffff 0%, #ffff99 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 24,
          fontWeight: 900,
          color: "#fff",
          boxShadow: `0 8px 20px rgba(0,102,255,0.4), 0 0 16px rgba(255,107,53,0.2)`,
          animation: "float 4s ease-in-out infinite"
        }}>
          🔧
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ fontFamily: themeColors.font, fontSize: 20, fontWeight: 900, letterSpacing: -0.5, color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
            FixQuick
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 9, color: "#ffffff", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Services</div>
          </div>
        </div>
        {user?.isAdmin && <span style={{ marginLeft: 8, fontSize: 10, background: "#ffffff", color: "#0066ff", padding: "3px 10px", borderRadius: 6, fontFamily: themeColors.body, letterSpacing: .5, fontWeight: 700 }}>{t.admin}</span>}
      </div>

      {/* Right side menu */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>

        {/* Language Selector */}
        <div style={{ position: "relative" }}>
          <button style={{ fontSize: 12, fontWeight: 700, background: "#ffffff", color: "#0066ff", padding: "10px 16px", border: "none", borderRadius: 8, cursor: "pointer", boxShadow: `0 4px 12px rgba(0,0,0,0.2)`, transition: "all .3s ease" }} onClick={() => setLangOpen(!langOpen)}>
            🌐 {t.name.split(" ")[0]}
          </button>
          {langOpen && (
            <div style={{ position: "absolute", top: 45, right: 0, background: "rgba(255,255,255,0.95)", border: `1.5px solid #0066ff`, borderRadius: 12, minWidth: 140, zIndex: 1000, overflow: "hidden", boxShadow: `0 12px 40px rgba(0,0,0,0.3)`, backdropFilter: "blur(20px)" }}>
              {Object.entries(LANGUAGES).map(([code, lang]) => (
                <div key={code} onClick={() => { setLang(code); setLangOpen(false); }} style={{ padding: "12px 16px", cursor: "pointer", fontSize: 13, color: lang === t ? "#0066ff" : "#333333", background: lang === t ? "rgba(0,102,255,0.1)" : "transparent", transition: "all .2s", borderBottom: code !== Object.keys(LANGUAGES).pop() ? `1px solid rgba(0,102,255,0.1)` : "none", fontWeight: lang === t ? 700 : 600, borderLeft: lang === t ? `3px solid #0066ff` : "3px solid transparent" }}>
                  {lang.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {!user && <>
          <button className="nav-button" style={{ fontSize: 13, fontWeight: 700, background: "#ffffff", color: "#0066ff", padding: "10px 16px", border: "none", borderRadius: 8, cursor: "pointer", boxShadow: `0 4px 12px rgba(0,0,0,0.2)`, transition: "all .3s ease" }} onClick={() => onNav("login")}>{t.login}</button>
          <button className="nav-button" style={{ fontSize: 13, fontWeight: 700, background: "#ff6b35", color: "#ffffff", padding: "10px 20px", border: "none", borderRadius: 8, cursor: "pointer", boxShadow: `0 4px 12px rgba(0,0,0,0.2)`, transition: "all .3s ease" }} onClick={() => onNav("register")}>{t.signUp} →</button>
        </>}
        {user && !user.isAdmin && <>
          <span style={{ fontSize: 12, color: "#ffffff", fontWeight: 600, padding: "0 12px", borderLeft: `1px solid rgba(255,255,255,0.3)`, borderRight: `1px solid rgba(255,255,255,0.3)` }}>👤 {user.fname}</span>
          <button style={{ fontSize: 13, fontWeight: 700, background: "#ffffff", color: "#0066ff", padding: "10px 16px", border: "none", borderRadius: 8, cursor: "pointer", boxShadow: `0 4px 12px rgba(0,0,0,0.2)`, transition: "all .3s ease" }} onClick={onLogout}>{t.logout}</button>
        </>}
        {user?.isAdmin && <>
          <button style={{ fontSize: 13, fontWeight: 700, background: "transparent", color: "#ffffff", padding: "10px 16px", border: "2px solid #ffffff", borderRadius: 8, cursor: "pointer", transition: "all .3s ease" }} onClick={() => onNav("admin")} title="Admin Panel">🛡️ Admin</button>
          <button style={{ fontSize: 13, fontWeight: 700, background: "#ffffff", color: "#0066ff", padding: "10px 16px", border: "none", borderRadius: 8, cursor: "pointer", boxShadow: `0 4px 12px rgba(0,0,0,0.2)`, transition: "all .3s ease" }} onClick={onLogout}>{t.logout}</button>
        </>}
      </div>
    </nav>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ services, reviews = [], onNav, lang, theme }) {
  const [hovered, setHovered] = useState(null);
  const themeColors = getTheme(theme);

  const features = [
    { icon: "⚡", title: "Instant Booking", desc: "Book trusted professionals in seconds" },
    { icon: "🏪", title: "Local Support", desc: "Support verified local service providers" },
    { icon: "🚀", title: "Fast Service", desc: "Professional help within 24 hours" },
  ];

  return (
    <div style={{ background: "linear-gradient(135deg, #0052ff 0%, #0066ff 25%, #ff6b35 75%, #ff8c5a 100%)", minHeight: "100vh", color: "#ffffff" }}>
      {/* ══════ HERO SECTION ══════ */}
      <div style={{ 
        position: "relative", 
        overflow: "hidden", 
        padding: "120px 40px 100px",
        textAlign: "center",
        background: "transparent"
      }} className="hero">
        {/* Animated Background Elements */}
        <div style={{ position: "absolute", top: "-50%", right: "-20%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(0,102,255,0.2) 0%, transparent 70%)", filter: "blur(40px)", animation: "float 20s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "-30%", left: "-10%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(255,107,53,0.15) 0%, transparent 70%)", filter: "blur(40px)", animation: "float 15s ease-in-out infinite reverse" }} />
        
        {/* Logo Icon */}
        <div style={{
          width: 120,
          height: 120,
          borderRadius: 24,
          background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 70,
          margin: "0 auto 40px",
          boxShadow: `0 20px 60px rgba(0,102,255,0.4), 0 0 40px rgba(255,107,53,0.2)`,
          animation: "float 6s ease-in-out infinite",
          border: "2px solid rgba(255,255,255,0.2)",
          position: "relative",
          zIndex: 1
        }}>
          🔧
        </div>

        {/* Main Heading */}
        <h1 style={{
          fontFamily: themeColors.font,
          fontSize: "clamp(2.4rem, 8vw, 4.5rem)",
          fontWeight: 900,
          lineHeight: 1.1,
          letterSpacing: -2,
          marginBottom: 16,
          color: "#ffffff",
          animation: "fadeUp .5s .1s ease both",
          textShadow: "0 4px 16px rgba(0,0,0,0.3)"
        }}>
          FIXQUICK
        </h1>

        {/* Tagline */}
        <p style={{
          fontFamily: themeColors.body,
          fontSize: "clamp(1.2rem, 3vw, 1.8rem)",
          fontWeight: 600,
          color: "#ffffff",
          marginBottom: 16,
          animation: "fadeUp .5s .2s ease both",
          textShadow: "0 2px 8px rgba(0,0,0,0.2)"
        }}>
          Your Ultimate Service Marketplace
        </p>

        {/* Subtitle */}
        <p style={{
          fontSize: 16,
          color: "rgba(255,255,255,0.95)",
          maxWidth: 500,
          margin: "0 auto 60px",
          lineHeight: 1.6,
          animation: "fadeUp .5s .3s ease both",
          textShadow: "0 2px 6px rgba(0,0,0,0.2)"
        }}>
          Shop Smart. Find Trusted Professionals. Support Local Services.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: "flex",
          gap: 20,
          justifyContent: "center",
          flexWrap: "wrap",
          animation: "fadeUp .5s .4s ease both",
          marginBottom: 80
        }}>
          <button 
            onClick={() => onNav("login")}
            style={{
              ...s.btn("primary", "lg"),
              padding: "18px 48px",
              fontSize: 16,
              fontWeight: 800,
              borderRadius: 12,
              boxShadow: `0 12px 40px ${themeColors.accentGlow}`,
              transition: "all .3s ease",
              textTransform: "uppercase",
              letterSpacing: 1,
              display: "flex",
              alignItems: "center",
              gap: 12,
              cursor: "pointer"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = `0 16px 50px ${themeColors.accentGlow}`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = `0 12px 40px ${themeColors.accentGlow}`;
            }}
          >
            ⚡ START BOOKING
          </button>

          <button 
            onClick={() => onNav("register")}
            style={{
              padding: "18px 48px",
              fontSize: 16,
              fontWeight: 800,
              borderRadius: 12,
              border: `2px solid ${themeColors.accent}`,
              background: "transparent",
              color: themeColors.accent,
              transition: "all .3s ease",
              textTransform: "uppercase",
              letterSpacing: 1,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 12
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `${themeColors.accent}10`;
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            👤 CREATE ACCOUNT
          </button>
        </div>

        {/* Quick Stats */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 32,
          maxWidth: 600,
          margin: "0 auto",
          animation: "fadeUp .5s .5s ease both"
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: themeColors.font, fontSize: 32, fontWeight: 900, color: "#ffff00", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>50K+</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.9)", marginTop: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Happy Customers</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: themeColors.font, fontSize: 32, fontWeight: 900, color: "#ffff00", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>10K+</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.9)", marginTop: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Professionals</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: themeColors.font, fontSize: 32, fontWeight: 900, color: "#ffff00", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>4.9★</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.9)", marginTop: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Top Rated</div>
          </div>
        </div>
      </div>

      {/* ══════ WHY CHOOSE FIXQUICK ══════ */}
      <div style={{
        padding: "100px 40px",
        maxWidth: 1200,
        margin: "0 auto",
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)"
      }}>
        <h2 style={{
          fontFamily: themeColors.font,
          fontSize: "clamp(2rem, 5vw, 3.2rem)",
          fontWeight: 900,
          textAlign: "center",
          marginBottom: 60,
          letterSpacing: -1,
          color: "#ffffff",
          textShadow: "0 4px 12px rgba(0,0,0,0.3)"
        }}>
          Why Choose FIXQUICK?
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 24
        }}>
          {features.map((feature, i) => (
            <div 
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                padding: 32,
                border: `2px solid ${hovered === i ? "#ffff00" : "rgba(255,255,255,0.2)"}`,
                borderRadius: 16,
                background: hovered === i ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
                transition: "all .3s ease",
                cursor: "pointer",
                transform: hovered === i ? "translateY(-8px)" : "translateY(0)",
                animation: `fadeUp .5s ${i * 0.1}s ease both`,
                backdropFilter: "blur(10px)"
              }}
            >
              <div style={{
                fontSize: 50,
                marginBottom: 20,
                display: "inline-block"
              }}>
                {feature.icon}
              </div>
              <h3 style={{
                fontFamily: themeColors.font,
                fontSize: 20,
                fontWeight: 800,
                marginBottom: 12,
                color: hovered === i ? "#ffff00" : "#ffffff",
                textShadow: "0 2px 6px rgba(0,0,0,0.2)"
              }}>
                {feature.title}
              </h3>
              <p style={{
                fontSize: 15,
                color: "rgba(255,255,255,0.85)",
                lineHeight: 1.6,
                textShadow: "0 1px 4px rgba(0,0,0,0.2)"
              }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ══════ SERVICES GRID ══════ */}
      <div style={{
        padding: "80px 40px",
        background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)",
        maxWidth: 1200,
        margin: "0 auto"
      }} className="service-grid">
        <h2 style={{
          fontFamily: themeColors.font,
          fontSize: "clamp(2rem, 5vw, 3.2rem)",
          fontWeight: 900,
          textAlign: "center",
          marginBottom: 16,
          letterSpacing: -1,
          color: "#ffffff",
          textShadow: "0 4px 12px rgba(0,0,0,0.3)"
        }}>
          Our Services
        </h2>
        <p style={{
          color: "rgba(255,255,255,0.9)",
          fontSize: 16,
          textAlign: "center",
          marginBottom: 60,
          maxWidth: 500,
          margin: "0 auto 60px",
          textShadow: "0 2px 6px rgba(0,0,0,0.2)"
        }}>
          Choose from {services.length} professional services available in your area
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 14
        }}>
          {services.map((svc, i) => (
            <div
              key={svc.id}
              onMouseEnter={() => setHovered(svc.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNav("register")}
              style={{
                padding: 24,
                border: `1.5px solid ${hovered === svc.id ? svc.color : "rgba(255,255,255,0.1)"}`,
                borderRadius: 16,
                background: hovered === svc.id ? `linear-gradient(135deg, ${svc.color}20 0%, ${svc.color}08 100%)` : "rgba(255,255,255,0.05)",
                cursor: "pointer",
                transition: "all .4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                transform: hovered === svc.id ? "translateY(-12px) scale(1.05)" : "translateY(0)",
                backdropFilter: "blur(20px)",
                boxShadow: hovered === svc.id ? `0 20px 40px ${svc.color}30, inset 0 1px 1px rgba(255,255,255,0.2)` : "0 8px 16px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.05)",
                animation: `fadeUp .5s ${i * 0.05}s ease both`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center"
              }}
            >
              <div style={{
                fontSize: 42,
                marginBottom: 12,
                display: "inline-block"
              }}>
                {svc.icon}
              </div>
              <h3 style={{
                fontFamily: themeColors.font,
                fontSize: 15,
                fontWeight: 800,
                marginBottom: 8,
                color: hovered === svc.id ? svc.color : themeColors.text
              }}>
                {svc.name}
              </h3>
              <p style={{
                fontSize: 12,
                color: G.muted,
                marginBottom: 14,
                lineHeight: 1.4
              }}>
                {svc.desc}
              </p>
              
              <div style={{ padding: "8px 0", marginBottom: 12 }}>
                <ServiceRating 
                  reviews={reviews.filter(r => (r.serviceId || r.service) === svc.name)} 
                  serviceName={svc.name} 
                  theme={themeColors} 
                />
              </div>

              <div style={{
                fontSize: 14,
                fontWeight: 800,
                color: svc.color,
                marginTop: "auto"
              }}>
                ₹{svc.base}+
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══════ TESTIMONIALS SLIDER ══════ */}
      {reviews && reviews.length > 0 && (
        <div style={{ padding: "80px 40px", position: "relative", overflow: "hidden", borderTop: `1px solid rgba(255,255,255,0.2)`, background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)" }}>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <h2 style={{ fontFamily: themeColors.font, fontSize: 36, fontWeight: 900, color: "#ffffff", textShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>Customer Feedback</h2>
            <p style={{ color: "rgba(255,255,255,0.85)", maxWidth: 500, margin: "16px auto 0", textShadow: "0 2px 6px rgba(0,0,0,0.2)" }}>See what our recent users have to say about FixQuick services.</p>
          </div>
          
          <div style={{ display: "flex", gap: "24px", overflowX: "auto", paddingBottom: "24px", scrollbarWidth: "thin", padding: "0 20px" }}>
            {[...reviews].reverse().slice(0, 10).map((rev, i) => (
              <div key={rev.id || i} style={{ 
                minWidth: 320, 
                maxWidth: 320, 
                background: themeColors.card, 
                padding: 24, 
                borderRadius: 16, 
                border: `1px solid ${themeColors.border}`,
                boxShadow: `0 12px 30px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.05)`,
                backdropFilter: "blur(20px)",
                transition: "transform 0.3s ease",
                animation: `fadeIn 0.5s ${i * 0.1}s ease both`,
                flexShrink: 0
              }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-8px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
              >
                <div style={{ display: "flex", gap: 4, color: "#ffb800", fontSize: 20, marginBottom: 12 }}>
                  {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                </div>
                <p style={{ fontSize: 14, color: themeColors.text, lineHeight: 1.6, fontStyle: "italic", marginBottom: 20 }}>
                  "{rev.comment || "Great service, highly recommended!"}"
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${themeColors.border}`, paddingTop: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: themeColors.primary }}>{rev.serviceId || "Service"}</div>
                  <div style={{ fontSize: 11, color: themeColors.muted }}>{new Date(rev.createdAt || Date.now()).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════ FOOTER ══════ */}
      <footer style={{
        padding: "40px",
        borderTop: `1.5px solid rgba(255,255,255,0.2)`,
        textAlign: "center",
        color: "rgba(255,255,255,0.8)",
        fontSize: 13,
        background: "linear-gradient(135deg, rgba(0,82,255,0.3) 0%, rgba(255,107,53,0.2) 100%)",
        boxShadow: "0 -4px 16px rgba(0,0,0,0.2)"
      }}>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontFamily: G.font, fontSize: 18, fontWeight: 900, color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
            FIXQUICK
          </span>
        </div>
        <div>© 2026 FixQuick. Your Ultimate Service Marketplace. All rights reserved.</div>
      </footer>
    </div>
  );
}

// ─── FORM INPUT ───────────────────────────────────────────────────────────────
function Input({ label, type = "text", value, onChange, placeholder, rows, options, required, lang, theme = "dark" }) {
  const [focused, setFocused] = useState(false);
  const themeColors = getTheme(theme);
  const el = options ? (
    <select value={value} onChange={e => onChange(e.target.value)} style={{ ...s.input(focused, theme), appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='${encodeURIComponent(themeColors.muted)}'%3E%3Cpath d='M0 0l6 8 6-8z'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center" }} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      {options.map(o => <option key={o.value} value={o.value} style={{ background: themeColors.surface }}>{o.label}</option>)}
    </select>
  ) : rows ? (
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{ ...s.input(focused, theme), resize: "vertical" }} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
  ) : (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={s.input(focused, theme)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
  );
  return (
    <div style={{ marginBottom: 18 }}>
      {label && <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 7, textTransform: "uppercase", letterSpacing: .5 }}>{label}{required && <span style={{ color: "#ff5500" }}> *</span>}</label>}
      {el}
    </div>
  );
}

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
function LoginPage({ users, onLogin, onNav, lang, theme }) {
  const t = LANGUAGES[lang];
  const themeColors = getTheme(theme);
  const [tab, setTab] = useState("user");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [loading, setLoading] = useState(false);

  // Sign in with Google via Supabase OAuth (redirect flow)
  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      console.log("🔐 Initiating Google sign-in...");
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/?auth=callback'
        }
      });
      
      if (error) {
        console.error("❌ Google sign-in error:", error);
        toast("Google sign-in failed: " + (error.message || error.toString()), "error");
        setLoading(false);
        return;
      }
      
      // Supabase will handle the redirect automatically
      // The onAuthStateChange listener will handle the redirect callback
      if (data?.url) {
        console.log("🔗 Redirecting to Google...");
        window.location.href = data.url;
      } else {
        console.log("✅ Google OAuth flow initiated");
        toast("Redirecting to Google Sign-In...", "info");
      }
    } catch (err) {
      console.error("❌ Google sign-in error", err);
      toast("Google sign-in failed: " + (err.message || err.toString()), "error");
      setLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    if (!adminEmail || !adminPass) return toast(t.fillAllFields, "error");
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    if (adminEmail === ADMIN_CREDS.email && adminPass === ADMIN_CREDS.password) {
      toast(t.welcome + " " + t.admin);
      onLogin({ isAdmin: true });
    } else {
      toast("Invalid admin credentials", "error");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(135deg, #0052ff 0%, #0066ff 25%, #ff6b35 75%, #ff8c5a 100%)" }}>
      <div style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.1) 100%)`, border: `1.5px solid rgba(255,255,255,0.3)`, padding: "44px 40px", width: "100%", maxWidth: 440, borderRadius: 20, backdropFilter: "blur(10px)", boxShadow: `0 8px 32px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.3)`, animation: "fadeUp .5s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
        <h2 style={{ fontFamily: themeColors.font, fontSize: 28, fontWeight: 800, letterSpacing: -1, marginBottom: 4, color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>{t.welcome}</h2>
        <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 14, marginBottom: 28, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Login to manage your bookings</p>
        {/* Tab */}
        <div style={{ display: "flex", background: themeColors.surface, borderRadius: 10, padding: 4, gap: 4, marginBottom: 26 }}>
          {["user", "admin"].map(tb => (
            <button key={tb} onClick={() => setTab(tb)} style={{ flex: 1, padding: "9px", borderRadius: 7, border: tb === tab ? `1.5px solid ${themeColors.primary}` : "none", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: themeColors.body, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", background: tab === tb ? `linear-gradient(135deg, ${themeColors.primary}, ${themeColors.accent})` : "transparent", color: tab === tb ? "#fff" : themeColors.muted, boxShadow: tab === tb ? `0 4px 16px rgba(0,102,255,0.3), inset 0 1px 1px rgba(255,255,255,0.3)` : "none" }}>{tb.charAt(0).toUpperCase() + tb.slice(1)}</button>
          ))}
        </div>

        {tab === "user" ? (
          <>
            <button onClick={handleGoogleSignIn} disabled={loading} style={{ background: `linear-gradient(135deg, ${themeColors.primary}, ${themeColors.accent})`, color: "#fff", border: `1.5px solid rgba(255,255,255,0.3)`, borderRadius: 10, padding: "12px", fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", boxShadow: `0 4px 20px rgba(0,102,255,0.4), inset 0 1px 1px rgba(255,255,255,0.3)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, opacity: loading ? 0.7 : 1 }}>
              <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" style={{ width: 18, height: 18, filter: "brightness(0) invert(1)" }} />
              {loading ? "Signing in..." : "Sign in with Google"}
            </button>
            <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: themeColors.muted }}>{t.newUser} <span style={{ color: themeColors.accent, cursor: "pointer", fontWeight: 600 }} onClick={() => onNav("register")}>{t.signUp}</span></p>
            <p style={{ textAlign: "center", marginTop: 10, fontSize: 12, color: themeColors.muted }}>Demo: user@demo.com / demo123</p>
          </>
        ) : (
          <>
            <Input label={t.email} type="email" value={adminEmail} onChange={setAdminEmail} placeholder=" " required theme={theme} />
            <Input label={t.password} type="password" value={adminPass} onChange={setAdminPass} placeholder=" " required theme={theme} />
            <button onClick={handleAdminLogin} disabled={loading} style={{ background: `linear-gradient(135deg, ${themeColors.primary}, ${themeColors.accent})`, color: "#fff", border: `1.5px solid rgba(255,255,255,0.3)`, borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", boxShadow: `0 4px 20px rgba(0,102,255,0.4), inset 0 1px 1px rgba(255,255,255,0.3)`, opacity: loading ? .7 : 1 }}>
              {loading ? "Logging in..." : t.login + " →"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function RegisterPage({ onRegister, onNav, lang, theme }) {
  const t = LANGUAGES[lang];
  const themeColors = getTheme(theme);
  const [f, setF] = useState({ fname: "", lname: "", email: "", mobile: "", password: "", address: "", city: "", state: "", pincode: "" });
  const [loading, setLoading] = useState(false);
  const set = k => v => setF(p => ({ ...p, [k]: v }));
  const states = Object.keys(STATE_CITIES);
  const cities = f.state ? STATE_CITIES[f.state] : [];

  const handle = async () => {
    if (!f.fname || !f.lname || !f.email || !f.mobile || !f.password || !f.address || !f.state || !f.city) return toast(t.fillAllFields, "error");
    if (f.password.length < 6) return toast("Password must be 6+ characters", "error");
    if (!/^\d{10}$/.test(f.mobile)) return toast("Enter valid 10-digit mobile", "error");
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    onRegister({ ...f, id: "u" + Date.now(), joined: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) });
    setLoading(false);
  };

  const handleStateChange = (selectedState) => {
    setF(p => ({ ...p, state: selectedState, city: "" }));
  };

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(135deg, #0052ff 0%, #0066ff 25%, #ff6b35 75%, #ff8c5a 100%)" }}>
      <div style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.1) 100%)`, border: `1.5px solid rgba(255,255,255,0.3)`, padding: "44px 40px", width: "100%", maxWidth: 500, borderRadius: 20, backdropFilter: "blur(10px)", boxShadow: `0 8px 32px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.3)`, animation: "fadeUp .5s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
        <h2 style={{ fontFamily: themeColors.font, fontSize: 28, fontWeight: 800, letterSpacing: -1, marginBottom: 4, color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>{t.createAccount}</h2>
        <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 14, marginBottom: 28, textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>Join FixQuick — book any service in minutes</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="input-grid">
          <Input label={t.firstName} value={f.fname} onChange={set("fname")} placeholder="" required theme={theme} />
          <Input label={t.lastName} value={f.lname} onChange={set("lname")} placeholder="" required theme={theme} />
        </div>
        <Input label={t.email} type="email" value={f.email} onChange={set("email")} placeholder="" required theme={theme} />
        <Input label={t.mobileNumber} type="tel" value={f.mobile} onChange={set("mobile")} placeholder="" required theme={theme} />
        <Input label={t.fullAddress} value={f.address} onChange={set("address")} placeholder="" required theme={theme} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="input-grid">
          <div style={{ marginBottom: 0 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 8, color: "#0052ff", textTransform: "uppercase", letterSpacing: 0.5 }}>{t.selectState} <span style={{ color: "#ff5500" }}>*</span></label>
            <select value={f.state} onChange={(e) => handleStateChange(e.target.value)} style={{ width: "100%", padding: "11px 12px", borderRadius: 8, border: `1px solid ${themeColors.border}`, background: themeColors.card, color: themeColors.text, fontSize: 13, fontFamily: themeColors.body, transition: "all .2s", outline: "none", cursor: "pointer" }} onFocus={(e) => e.target.style.borderColor = themeColors.accent} onBlur={(e) => e.target.style.borderColor = themeColors.border}>
              <option value="">-- {t.selectState} --</option>
              {states.map(state => <option key={state} value={state}>{state}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 0 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 8, color: "#0052ff", textTransform: "uppercase", letterSpacing: 0.5 }}>{t.selectCity} <span style={{ color: "#ff5500" }}>*</span></label>
            <select value={f.city} onChange={(e) => set("city")(e.target.value)} disabled={!f.state} style={{ width: "100%", padding: "11px 12px", borderRadius: 8, border: `1px solid ${themeColors.border}`, background: !f.state ? themeColors.surface : themeColors.card, color: !f.state ? themeColors.muted : themeColors.text, fontSize: 13, fontFamily: themeColors.body, transition: "all .2s", outline: "none", cursor: f.state ? "pointer" : "not-allowed", opacity: !f.state ? 0.5 : 1 }} onFocus={(e) => f.state && (e.target.style.borderColor = themeColors.accent)} onBlur={(e) => e.target.style.borderColor = themeColors.border}>
              <option value="">-- {t.selectCity} --</option>
              {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
        </div>
        <Input label="Pincode" value={f.pincode} onChange={set("pincode")} placeholder="" theme={theme} />
        <Input label={t.password} type="password" value={f.password} onChange={set("password")} placeholder="" required theme={theme} />
        <button onClick={handle} disabled={loading} style={{ background: `linear-gradient(135deg, ${themeColors.primary}, ${themeColors.accent})`, color: "#fff", border: `1.5px solid rgba(255,255,255,0.3)`, borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", boxShadow: `0 4px 20px rgba(0,102,255,0.4), inset 0 1px 1px rgba(255,255,255,0.3)`, opacity: loading ? .7 : 1 }}>
          {loading ? "Creating account..." : t.createAccount + " →"}
        </button>
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: themeColors.muted }}>{t.alreadyHave} <span style={{ color: themeColors.accent, cursor: "pointer", fontWeight: 600 }} onClick={() => onNav("login")}>{t.login}</span></p>
      </div>
    </div>
  );
}

// ─── NOTIFICATION CENTER ──────────────────────────────────────────────────────
function NotificationCenter({ notifications, onMarkRead, onDelete, onClearAll, lang, theme, bookings }) {
  const themeColors = getTheme(theme);
  const t = LANGUAGES[lang];
  
  const getStatusEmoji = (action) => {
    const emojis = {
      "Confirmed": "✅",
      "Done": "🎉",
      "Cancelled": "❌",
      "Pending": "⏳",
      "Rejected": "🚫",
    };
    return emojis[action] || "📬";
  };
  
  const getStatusColor = (action) => {
    const colors = {
      "Confirmed": themeColors.success || "#22d37a",
      "Done": "#00d4ff",
      "Cancelled": themeColors.danger || "#ff4757",
      "Pending": themeColors.warn || "#ffb347",
      "Rejected": "#ff4757",
    };
    return colors[action] || themeColors.accent;
  };
  
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontFamily: themeColors.font, fontSize: 26, fontWeight: 800, letterSpacing: -1, marginBottom: 4, background: `linear-gradient(135deg, #0052ff 0%, #ff5500 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            🔔 {t.notifications || "Notifications"}
          </h2>
          <p style={{ color: themeColors.muted, fontSize: 14 }}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All caught up!"}
          </p>
        </div>
        {notifications.length > 0 && <button onClick={onClearAll} style={{ padding: "8px 14px", background: `linear-gradient(135deg, rgba(255,71,87,0.9) 0%, rgba(255,20,20,0.9) 100%)`, color: "#fff", border: "1px solid rgba(255,71,87,0.5)", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", boxShadow: "0 4px 12px rgba(255,71,87,0.25)" }} onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 6px 20px rgba(255,71,87,0.4)"; }} onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 12px rgba(255,71,87,0.25)"; }}>
          🗑️ {t.clear || "Clear All"}
        </button>}
      </div>

      {notifications.length === 0 ? (
        <div style={{ background: "rgba(255,255,255,0.06)", border: `1.5px solid rgba(255,255,255,0.1)`, borderRadius: 16, padding: 40, textAlign: "center", backdropFilter: "blur(20px)", boxShadow: "0 8px 32px rgba(0,102,255,0.15), inset 0 1px 1px rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
          <p style={{ fontSize: 14, color: themeColors.muted, marginBottom: 8 }}>{t.noNotifications || "No notifications yet"}</p>
          <p style={{ fontSize: 12, color: themeColors.muted }}>Check back later for updates on your bookings</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {[...notifications].reverse().map(notif => {
            const booking = bookings.find(b => b.id === notif.bookingId);
            const statusColor = getStatusColor(notif.action);
            const statusEmoji = getStatusEmoji(notif.action);
            
            return (
              <div
                key={notif.id}
                onClick={() => !notif.read && onMarkRead(notif.id)}
                style={{
                  padding: 16,
                  borderLeft: `4px solid ${statusColor}`,
                  background: notif.read ? "rgba(255,255,255,0.04)" : `linear-gradient(135deg, ${statusColor}15 0%, ${statusColor}05 100%)`,
                  border: `1px solid ${notif.read ? "rgba(255,255,255,0.08)" : statusColor + "40"}`,
                  borderRadius: 12,
                  cursor: "pointer",
                  transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  opacity: notif.read ? 0.7 : 1,
                  backdropFilter: "blur(10px)",
                  boxShadow: notif.read ? "0 2px 8px rgba(0,0,0,0.1)" : `0 4px 16px ${statusColor}20, inset 0 1px 1px rgba(255,255,255,0.1)`
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateX(4px)"; if (!notif.read) e.currentTarget.style.boxShadow = `0 6px 20px ${statusColor}30, inset 0 1px 1px rgba(255,255,255,0.1)`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateX(0)"; e.currentTarget.style.boxShadow = notif.read ? "0 2px 8px rgba(0,0,0,0.1)" : `0 4px 16px ${statusColor}20, inset 0 1px 1px rgba(255,255,255,0.1)`; }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  {/* Status Badge (Advanced Level) */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: `${statusColor}18`,
                      border: `1.5px solid ${statusColor}33`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    {statusEmoji}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    {/* Basic Level - Main Info */}
                    <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", marginBottom: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: themeColors.text, marginBottom: 2 }}>
                          Booking #{notif.bookingId}
                        </div>
                        <div style={{ fontSize: 13, color: statusColor, fontWeight: 600 }}>
                          {t.statusUpdated || "Status updated to"} <strong>{notif.action}</strong>
                        </div>
                      </div>
                      {!notif.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: themeColors.accent, flexShrink: 0, marginTop: 6 }} />}
                    </div>
                    
                    {/* Advanced Level - Booking Details */}
                    {booking && (
                      <div style={{ background: themeColors.surface, padding: 10, borderRadius: 6, marginBottom: 10, fontSize: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, color: themeColors.muted }}>
                          <span>📅 {booking.date}</span>
                          <span>💰 ₹{booking.amount}</span>
                        </div>
                        <div style={{ color: themeColors.muted, fontSize: 11 }}>
                          🔧 {booking.service}
                        </div>
                      </div>
                    )}
                    
                    {/* Time (Both Levels) */}
                    <div style={{ fontSize: 11, color: themeColors.muted }}>
                      {formatTime(notif.timestamp)}
                    </div>
                  </div>
                  
                  {/* Delete Button */}
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onDelete(notif.id);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: themeColors.muted,
                      fontSize: 14,
                      padding: 4,
                      transition: "color .2s",
                    }}
                    onMouseEnter={e => (e.target.style.color = themeColors.danger)}
                    onMouseLeave={e => (e.target.style.color = themeColors.muted)}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── USER DASHBOARD ───────────────────────────────────────────────────────────
function UserDashboard({ user, services, bookings, notifications, reviews, onBook, onDeleteUserBooking, onMarkNotificationRead, onDeleteNotification, onClearAllNotifications, onLogout, onReviewSubmit, lang, theme }) {
  const themeColors = getTheme(theme);
  const t = LANGUAGES[lang];
  const [tab, setTab] = useState("book");
  const [deletingNotif, setDeletingNotif] = useState(null);
  const myBookings = bookings.filter(b => b.userId === user.id);
  const myNotifications = notifications.filter(n => n.userId === user.id);
  const unreadCount = myNotifications.filter(n => !n.read).length;

  const handleDeleteMyBooking = (bookingId) => {
    if (window.confirm("Are you sure you want to delete this booking? This action cannot be undone.")) {
      // Delete booking
      onDeleteUserBooking(bookingId);
      
      // Show delete notification popup
      setDeletingNotif({
        id: bookingId,
        message: "Booking deleted successfully",
        type: "success"
      });
      setTimeout(() => setDeletingNotif(null), 3000);
    }
  };

  const sideItems = [
    { id: "book", icon: "🏠", label: t.bookService },
    { id: "mybookings", icon: "📋", label: t.myBookings },
    { id: "reviews", icon: "⭐", label: t.reviews },
    { id: "notifications", icon: "🔔", label: t.notifications || "Notifications", badge: unreadCount },
    { id: "profile", icon: "👤", label: t.profile },
  ];

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 64px)", background: "linear-gradient(135deg, #0052ff 0%, #0066ff 25%, #ff6b35 75%, #ff8c5a 100%)" }} className="dashboard">
      <aside style={{ width: 230, background: "rgba(0, 0, 0, 0.15)", backdropFilter: "blur(30px)", borderRight: `1.5px solid rgba(255,255,255,0.2)`, padding: "28px 14px", flexShrink: 0, display: "flex", flexDirection: "column", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.1)" }} className="sidebar">
        <div style={{ padding: "12px 14px", marginBottom: 16, background: "rgba(255, 255, 255, 0.1)", backdropFilter: "blur(10px)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.3)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.2)" }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: `linear-gradient(135deg, #ffffff 0%, #ffff99 100%)`, border: `2px solid rgba(255,255,255,0.6)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 10, color: "#0066ff", fontWeight: 700, boxShadow: "0 4px 15px rgba(255,255,255,0.3)" }}>
            {user.fname?.[0]}{user.lname?.[0]}
          </div>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#ffffff", textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}>{user.fname} {user.lname}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", marginTop: 2, textShadow: "0 1px 3px rgba(0,0,0,0.2)" }}>{user.email}</div>
        </div>
        <div style={{ flex: 1 }}>
          {sideItems.map(item => (
            <div key={item.id} onClick={() => setTab(item.id)} style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 500, marginBottom: 4, background: tab === item.id ? "rgba(255,255,255,0.2)" : "transparent", color: tab === item.id ? "#ffff00" : "rgba(255,255,255,0.8)", transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", borderLeft: tab === item.id ? `3px solid #ffffff` : "3px solid transparent", backdropFilter: tab === item.id ? "blur(10px)" : "none", boxShadow: tab === item.id ? "0 4px 12px rgba(255,255,255,0.2)" : "none", textShadow: "0 1px 3px rgba(0,0,0,0.2)" }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span> {item.label}
                {item.badge && item.badge > 0 && <span style={{ marginLeft: "auto", background: `#ffff00`, color: "#0066ff", fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>{item.badge}</span>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: `1px solid rgba(255,255,255,0.2)`, paddingTop: 16, marginTop: 16 }}>
          <div onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 10, cursor: "pointer", fontSize: 14, color: "#0066ff", fontWeight: 700, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", background: `#ffffff`, boxShadow: `0 4px 16px rgba(255,255,255,0.4)` }}>
            <span>🚪</span> {t.logout}
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 36, overflow: "auto", background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)", color: "#ffffff", backdropFilter: "blur(10px)" }} className="main-content">
        {tab === "book" && <BookForm user={user} services={services} onBook={b => { onBook(b); setTab("mybookings"); }} lang={lang} theme={theme} />}
        {tab === "mybookings" && <MyBookings bookings={myBookings} onDeleteBooking={handleDeleteMyBooking} showNotif={setDeletingNotif} onReviewSubmit={onReviewSubmit} lang={lang} theme={theme} />}
        {tab === "reviews" && <ReviewsList reviews={reviews} services={services} lang={lang} theme={theme} onReviewSubmit={onReviewSubmit} />}
        {tab === "notifications" && <NotificationCenter notifications={myNotifications} onMarkRead={onMarkNotificationRead} onDelete={onDeleteNotification} onClearAll={onClearAllNotifications} lang={lang} theme={theme} bookings={bookings} />}
        {tab === "profile" && <ProfileView user={user} bookings={myBookings} lang={lang} theme={theme} />}
      </main>

      {deletingNotif && (
        <div style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          background: `linear-gradient(135deg, rgba(34,211,122,0.9) 0%, rgba(0,180,102,0.9) 100%)`,
          color: "#fff",
          padding: "16px 24px",
          borderRadius: 12,
          border: "1px solid rgba(34,211,122,0.5)",
          boxShadow: "0 12px 32px rgba(34,211,122,0.4), inset 0 1px 1px rgba(255,255,255,0.3)",
          fontSize: 14,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 1000,
          animation: "slideIn .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          backdropFilter: "blur(20px)",
          letterSpacing: 0.3
        }}>
          <span style={{ fontSize: 18, animation: "glow .6s ease" }}>✓</span>
          {deletingNotif.message}
        </div>
      )}
    </div>
  );
}

function BookForm({ user, services, onBook, lang, theme }) {
  const t = LANGUAGES[lang];
  const themeColors = getTheme(theme);
  const [f, setF] = useState({ name: user.fname + " " + user.lname, mobile: user.mobile || "", address: user.address || "", state: user.state || "", city: user.city || "", serviceId: services[0]?.id || "", date: "", time: "09:00", meridiem: "AM", desc: "", days: 1 });
  const [loading, setLoading] = useState(false);
  const set = k => v => setF(p => ({ ...p, [k]: v }));

  const submit = async () => {
    if (!f.address || !f.state || !f.city || !f.date || !f.time || !f.desc || !f.days) return toast(t.fillAllFields, "error");
    const svc = services.find(s => s.id === f.serviceId);
    if (!svc) return toast("Please select a valid service", "error");
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    const finalAmount = svc.base * f.days;
    const bookingDateTime = `${f.date} ${f.time} ${f.meridiem}`;
    console.log("📤 Submitting booking with data:", { 
      days: f.days, 
      dayType: typeof f.days,
      serviceId: f.serviceId,
      userId: user.id,
      address: f.address,
      desc: f.desc 
    });
    onBook({ 
      id: uid(), 
      userId: user.id, 
      name: f.name, 
      mobile: f.mobile, 
      address: f.address, 
      state: f.state, 
      city: f.city, 
      service: svc.name, 
      serviceIcon: svc.icon, 
      serviceColor: svc.color, 
      datetime: bookingDateTime, 
      date: f.date, 
      time: f.time, 
      meridiem: f.meridiem, 
      days: String(f.days), // Convert to string for database compatibility (TEXT column)
      desc: f.desc, 
      status: "Pending", 
      createdAt: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }), 
      amount: finalAmount // Keep as number for DECIMAL database column
    });
    toast(t.bookingConfirmed + " 🎉");
    setLoading(false);
  };

  const svc = services.find(s => s.id === f.serviceId);
  const today = new Date().toISOString().split('T')[0];
  const availableCities = f.state ? STATE_CITIES[f.state] || [] : [];

  return (
    <div style={{ maxWidth: 680, animation: "fadeIn .3s" }}>
      <h2 style={{ fontFamily: themeColors.font, fontSize: 26, fontWeight: 800, letterSpacing: -1, marginBottom: 4, color: themeColors.text }}>{t.bookService}</h2>
      <p style={{ color: themeColors.muted, fontSize: 14, marginBottom: 32 }}>Fill your details and we''ll send a verified professional</p>

      <div style={{ marginBottom: 28 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 12, textTransform: "uppercase", letterSpacing: .5 }}>{t.selectService} <span style={{ color: "#ff5500" }}>*</span></label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
          {services.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", padding: 20, textAlign: "center", color: G.muted }}>Loading services...</div>
          ) : (
            services.map((sv, i) => (
            <div key={sv.id} onClick={() => setF(p => ({ ...p, serviceId: sv.id }))} style={{ padding: "16px 14px", borderRadius: 14, cursor: "pointer", border: `1.5px solid ${f.serviceId === sv.id ? sv.color : "rgba(255,255,255,0.1)"}`, background: f.serviceId === sv.id ? `linear-gradient(135deg, ${sv.color}20 0%, ${sv.color}08 100%)` : "rgba(255,255,255,0.04)", transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", textAlign: "center", backdropFilter: "blur(15px)", boxShadow: f.serviceId === sv.id ? `0 12px 30px ${sv.color}30, inset 0 1px 1px rgba(255,255,255,0.2)` : "0 4px 12px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.05)", transform: f.serviceId === sv.id ? "translateY(-4px) scale(1.02)" : "translateY(0)", animation: `fadeUp .3s ${i * 0.05}s ease both` }}>
              <div style={{ fontSize: 28, marginBottom: 8, display: "inline-block" }}>{sv.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: f.serviceId === sv.id ? sv.color : G.text }}>{sv.name}</div>
              <div style={{ fontSize: 11, color: G.muted, marginTop: 4, fontWeight: 500 }}>₹{sv.base}+</div>
            </div>
          ))
          )}
        </div>
      </div>

      <div style={{ ...s.card(), padding: 32, background: "rgba(255,255,255,0.06)", border: `1.5px solid rgba(255,255,255,0.1)`, boxShadow: "0 12px 40px rgba(0,102,255,0.15), inset 0 1px 1px rgba(255,255,255,0.1)", animation: "fadeUp .4s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }} className="input-grid">
          <Input label={t.yourName} value={f.name} onChange={set("name")} placeholder="Enter full name" required />
          <Input label={t.mobileNumber} value={f.mobile} onChange={set("mobile")} placeholder="10-digit mobile number" required />
        </div>
        <Input label={t.fullAddress} value={f.address} onChange={set("address")} placeholder="House no., Street, Area, City" rows={2} required />
        
        {/* ─── STATE & CITY SELECTION ─── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: .5 }}>{t.selectState} <span style={{ color: "#ff5500" }}>*</span></label>
            <select value={f.state} onChange={e => { set("state")(e.target.value); set("city")(""); }} style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: `1.5px solid rgba(255,255,255,0.1)`, background: "rgba(255,255,255,0.05)", color: G.text, fontSize: 14, fontFamily: G.body, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", outline: "none", cursor: "pointer", backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.05)" }} onFocus={e => { e.target.style.borderColor = "rgba(0,102,255,0.6)"; e.target.style.background = "rgba(0,102,255,0.08)"; e.target.style.boxShadow = "0 0 12px rgba(0,102,255,0.3), inset 0 1px 2px rgba(255,255,255,0.1)"; }} onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.background = "rgba(255,255,255,0.05)"; e.target.style.boxShadow = "inset 0 1px 2px rgba(255,255,255,0.05)"; }}>
              <option value="">Choose State...</option>
              {Object.keys(STATE_CITIES).map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: .5 }}>{t.selectCity} <span style={{ color: "#ff5500" }}>*</span></label>
            <select value={f.city} onChange={e => set("city")(e.target.value)} disabled={!f.state} style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: `1.5px solid ${!f.state ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)"}`, background: !f.state ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)", color: !f.state ? G.muted : G.text, fontSize: 14, fontFamily: G.body, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", outline: "none", cursor: f.state ? "pointer" : "not-allowed", opacity: !f.state ? 0.5 : 1, backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.05)" }} onFocus={e => { if (f.state) { e.target.style.borderColor = "rgba(0,102,255,0.6)"; e.target.style.background = "rgba(0,102,255,0.08)"; e.target.style.boxShadow = "0 0 12px rgba(0,102,255,0.3), inset 0 1px 2px rgba(255,255,255,0.1)"; } }} onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.background = "rgba(255,255,255,0.05)"; e.target.style.boxShadow = "inset 0 1px 2px rgba(255,255,255,0.05)"; }}>
              <option value="">Choose City...</option>
              {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
        </div>
        
        {/* ─── DATE & TIME PICKER ─── */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: .5 }}>📅 {t.preferredDateTime} <span style={{ color: "#ff5500" }}>*</span></label>
          <div className="responsive-grid" style={{ gap: 12 }}>
            <Input type="date" value={f.date} onChange={set("date")} min={today} required style={{ gridColumn: "span 1" }} />
            <Input type="time" value={f.time} onChange={set("time")} required style={{ gridColumn: "span 1" }} />
            <select value={f.meridiem} onChange={e => set("meridiem")(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: `1.5px solid rgba(255,255,255,0.1)`, background: "rgba(255,255,255,0.05)", color: G.text, fontSize: 14, fontFamily: G.body, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", outline: "none", cursor: "pointer", backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.05)", marginBottom: 18 }} onFocus={e => { e.target.style.borderColor = "rgba(0,102,255,0.6)"; e.target.style.background = "rgba(0,102,255,0.08)"; e.target.style.boxShadow = "0 0 12px rgba(0,102,255,0.3), inset 0 1px 2px rgba(255,255,255,0.1)"; }} onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.background = "rgba(255,255,255,0.05)"; e.target.style.boxShadow = "inset 0 1px 2px rgba(255,255,255,0.05)"; }}>
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: .5 }}>{t.selectDays} <span style={{ color: "#ff5500" }}>*</span></label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((day, i) => (
              <button key={day} onClick={() => set("days")(day)} style={{ ...s.btn(f.days === day ? "primary" : "ghost", "sm"), width: "100%", fontSize: 13, padding: "10px 8px", fontWeight: 700, background: f.days === day ? `linear-gradient(135deg, #0052ff 0%, #ff5500 100%)` : "rgba(255,255,255,0.04)", border: f.days === day ? "none" : `1.5px solid rgba(0,82,255,0.15)`, color: f.days === day ? "#fff" : G.text, boxShadow: f.days === day ? `0 6px 20px rgba(0,82,255,0.3), inset 0 1px 1px rgba(255,255,255,0.3)` : "inset 0 1px 1px rgba(255,255,255,0.05)", animation: `fadeUp .2s ${i * 0.03}s ease both` }}>
                {day}d
              </button>
            ))}
          </div>
        </div>

        <Input label={t.describeProblem} value={f.desc} onChange={set("desc")} placeholder={`Explain the issue in detail for ${svc?.name || "the service"}...`} rows={3} required />

        {svc && (
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 14, padding: "16px 18px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center", border: `1.5px solid rgba(255,255,255,0.1)`, backdropFilter: "blur(20px)", boxShadow: "0 8px 24px rgba(0,102,255,0.12), inset 0 1px 1px rgba(255,255,255,0.1)", animation: "fadeUp .4s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 28, display: "inline-block", animation: "float 3s ease-in-out infinite" }}>{svc.icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: svc.color }}>{svc.name}</div>
                <div style={{ fontSize: 12, color: "#0052ff", marginTop: 2, fontWeight: 700 }}>{t.estimatedPrice}</div>
              </div>
            </div>
            <div style={{ fontFamily: G.font, fontSize: 28, fontWeight: 900, color: "#0052ff" }}>₹{svc.base * f.days}</div>
          </div>
        )}

        <button onClick={submit} disabled={loading} style={{ ...s.btn("primary"), width: "100%", padding: 16, fontSize: 16, fontWeight: 700, boxShadow: `0 12px 32px rgba(0,102,255,0.4), 0 0 20px rgba(255,107,53,0.2)`, opacity: loading ? .7 : 1, transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)", letterSpacing: 0.5 }} onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 16px 40px rgba(0,102,255,0.5), 0 0 30px rgba(255,107,53,0.3)"; }} onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 12px 32px rgba(0,102,255,0.4), 0 0 20px rgba(255,107,53,0.2)"; }}>
          {loading ? "Confirming..." : t.confirmBooking + " →"}
        </button>
      </div>
    </div>
  );
}

function MyBookings({ bookings, onDeleteBooking, showNotif, onReviewSubmit, lang, theme }) {
  const themeColors = getTheme(theme);
  const [reviewBookingId, setReviewBookingId] = useState(null);
  const t = LANGUAGES[lang];
  const statusGradient = { 
    Pending: "linear-gradient(135deg, #ffb347 0%, #ff9100 100%)",
    Confirmed: "linear-gradient(135deg, #0099ff 0%, #0052ff 100%)",
    Done: "linear-gradient(135deg, #22d37a 0%, #00b366 100%)",
    Cancelled: "linear-gradient(135deg, #ff4757 0%, #ff1744 100%)"
  };

  const getBookingAge = (createdAt) => {
    if (!createdAt) return "Recently booked";
    const created = new Date(createdAt);
    const now = new Date();
    const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return created.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  };
  
  return (
    <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontFamily: themeColors.font, fontSize: 32, fontWeight: 900, letterSpacing: -1.5, marginBottom: 8, background: `linear-gradient(135deg, #0052ff 0%, #ff5500 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{t.myBookings}</h2>
        <p style={{ color: themeColors.muted, fontSize: 14, marginBottom: 0 }}>Track and manage all your service requests</p>
      </div>

      {bookings.length === 0 ? (
        <div style={{ 
          background: `rgba(255,255,255,0.06)`,
          border: `1.5px dashed rgba(255,255,255,0.1)`,
          borderRadius: 24,
          padding: "80px 40px",
          textAlign: "center",
          animation: "fadeUp .5s ease",
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 32px rgba(0,102,255,0.15), inset 0 1px 1px rgba(255,255,255,0.1)"
        }}>
          <div style={{ fontSize: 80, marginBottom: 24, animation: "pulse 2s ease-in-out infinite" }}>✨</div>
          <h3 style={{ fontFamily: themeColors.font, fontSize: 24, fontWeight: 700, color: themeColors.text, marginBottom: 12 }}>No Bookings Yet</h3>
          <p style={{ color: themeColors.muted, fontSize: 15, marginBottom: 28, maxWidth: 400, margin: "0 auto 28px" }}>Your first booking will appear here. Explore our services and book now to get started!</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <span style={{ display: "inline-block", background: `${themeColors.accent}20`, color: themeColors.accent, padding: "8px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>⚡ Quick service available</span>
            <span style={{ display: "inline-block", background: `${themeColors.success}20`, color: themeColors.success, padding: "8px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>✓ Verified professionals</span>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
          {[...bookings].reverse().map((b, i) => (
            <div 
              key={b.id} 
              style={{
                background: "rgba(255,255,255,0.06)",
                border: `1.5px solid rgba(255,255,255,0.1)`,
                borderRadius: 20,
                overflow: "hidden",
                animation: `fadeUp .5s ${i * 0.08}s ease both`,
                transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                cursor: "pointer",
                transform: "translateY(0)",
                boxShadow: "0 8px 24px rgba(0,102,255,0.12), inset 0 1px 1px rgba(255,255,255,0.1)",
                display: "flex",
                flexDirection: "column",
                backdropFilter: "blur(20px)"
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
                e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,102,255,0.25), inset 0 1px 1px rgba(255,255,255,0.1)";
                e.currentTarget.style.borderColor = "rgba(0,102,255,0.5)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,102,255,0.12), inset 0 1px 1px rgba(255,255,255,0.1)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
              }}
            >
              {/* Top gradient bar */}
              <div style={{ height: 4, background: statusGradient[b.status], boxShadow: `0 0 20px ${statusGradient[b.status]}` }} />
              
              {/* Header with icon and status */}
              <div style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `1px solid rgba(255,255,255,0.05)` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ 
                    width: 56, 
                    height: 56, 
                    borderRadius: 14, 
                    background: `linear-gradient(135deg, ${b.serviceColor}30 0%, ${b.serviceColor}10 100%)`,
                    border: `1.5px solid ${b.serviceColor}60`,
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    fontSize: 28,
                    fontWeight: 700,
                    boxShadow: `0 4px 16px ${b.serviceColor}20`,
                    backdropFilter: "blur(10px)"
                  }}>
                    {b.serviceIcon}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: themeColors.text, marginBottom: 4, fontFamily: themeColors.font }}>{b.service}</h3>
                    <div style={{ fontSize: 11, color: themeColors.muted, fontFamily: "monospace", letterSpacing: 0.5 }}>#{b.id}</div>
                  </div>
                </div>
                <div style={{
                  padding: "6px 12px",
                  borderRadius: 12,
                  background: statusGradient[b.status],
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  boxShadow: `0 4px 12px ${statusGradient[b.status].includes("#") ? statusGradient[b.status] + "40" : "rgba(0,0,0,0.2)"}`,
                  backdropFilter: "blur(10px)"
                }}>
                  {b.status}
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: "20px 24px" }}>
                {/* Price */}
                <div style={{ marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: themeColors.muted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Total Amount</span>
                  <span style={{ fontFamily: themeColors.font, fontSize: 24, fontWeight: 900, color: b.serviceColor }}>₹{b.amount}</span>
                </div>

                {/* Details grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
                  <div style={{ padding: 12, background: "rgba(255,255,255,0.05)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" }}>
                    <div style={{ fontSize: 11, color: themeColors.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>📅 Date & Time</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: themeColors.text }}>{b.date || "TBD"}</div>
                    <div style={{ fontSize: 12, color: themeColors.muted, marginTop: 3 }}>{b.time} {b.meridiem || ""}</div>
                  </div>
                  <div style={{ padding: 12, background: "rgba(255,255,255,0.05)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" }}>
                    <div style={{ fontSize: 11, color: themeColors.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>⏱️ Duration</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: themeColors.text }}>{b.days} day{b.days > 1 ? "s" : ""}</div>
                    {b.timeSlot && <div style={{ fontSize: 12, color: themeColors.muted, marginTop: 3 }}>Slot: {b.timeSlot}</div>}
                  </div>
                </div>

                {/* Location */}
                <div style={{ padding: 12, background: "rgba(255,255,255,0.05)", borderRadius: 10, marginBottom: 16, border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" }}>
                  <div style={{ fontSize: 11, color: G.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>📍 Location</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: G.text, marginBottom: 3 }}>{b.city}, {b.state}</div>
                  <div style={{ fontSize: 12, color: G.muted, lineHeight: 1.4 }}>{b.address}</div>
                </div>

                {/* Issue description */}
                {b.desc && (
                  <div style={{ 
                    padding: 12, 
                    background: `${b.serviceColor}10`,
                    border: `1px solid ${b.serviceColor}30`,
                    borderRadius: 10, 
                    marginBottom: 0 
                  }}>
                    <div style={{ fontSize: 11, color: G.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>📝 Issue Details</div>
                    <div style={{ fontSize: 13, color: G.text, lineHeight: 1.5, fontWeight: 500 }}>{b.desc}</div>
                  </div>
                )}
              </div>

              {/* Footer with date and actions */}
              <div style={{ padding: "16px 24px", background: G.surface, borderTop: `1px solid ${G.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: "auto" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: G.muted, fontWeight: 600, marginBottom: 2 }}>🕐 Booked</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: G.text }}>{getBookingAge(b.createdAt)}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {b.status === "Done" || b.status === "Cancelled" ? (
                    <button
                      onClick={() => {
                        if (window.confirm("Delete this booking? You cannot undo this action.")) {
                          onDeleteBooking(b.id);
                          showNotif && showNotif({
                            message: `🗑️ Booking #${b.id} deleted`,
                            type: "success"
                          });
                        }
                      }}
                      style={{
                        padding: "6px 12px",
                        background: themeColors.danger || "#ff4757",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all .2s",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        whiteSpace: "nowrap"
                      }}
                      onMouseEnter={e => {
                        e.target.style.opacity = "0.8";
                        e.target.style.transform = "scale(1.05)";
                      }}
                      onMouseLeave={e => {
                        e.target.style.opacity = "1";
                        e.target.style.transform = "scale(1)";
                      }}
                    >
                      🗑️ Delete
                    </button>
                  ) : (
                    <div style={{ fontSize: 11, color: G.muted, padding: "6px 12px" }}>
                      {b.status === "Pending" ? "⏳ Awaiting confirmation" : "✅ Confirmed"}
                    </div>
                  )}
                  <div style={{ 
                    width: 28, 
                    height: 28, 
                    borderRadius: "50%", 
                    background: statusGradient[b.status],
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    color: "#fff",
                    fontWeight: 700
                  }}>
                    {b.status === "Done" ? "✓" : b.status === "Pending" ? "⏳" : b.status === "Confirmed" ? "✔" : "✕"}
                  </div>
                </div>
              </div>
              {/* Review Button for Done & Unreviewed */}
              {b.status === "Done" && !b.reviewed && (
                <div style={{ padding: "0 24px 20px" }}>
                  <button 
                    onClick={() => setReviewBookingId(b.id)}
                    style={{
                      width: "100%", padding: "12px", background: `linear-gradient(135deg, ${themeColors.accent} 0%, ${themeColors.primary} 100%)`, 
                      color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer",
                      boxShadow: `0 4px 15px ${themeColors.accentGlow}`, transition: "all .3s"
                    }}
                  >
                    ⭐ Rate Service
                  </button>
                </div>
              )}
            </div>
          ))}

          {reviewBookingId && (
            <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
              <div style={{ background: themeColors.card, borderRadius: 16, width: "100%", maxWidth: 500, border: `1px solid ${themeColors.border}`, position: "relative", boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>
                <button onClick={() => setReviewBookingId(null)} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", fontSize: 28, color: "#0052ff", cursor: "pointer", fontWeight: 700 }}>×</button>
                <div style={{ padding: "32px 24px" }}>
                  <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16, color: themeColors.text }}>Leave a Review</h3>
                  {(() => {
                    const rb = bookings.find(B => B.id === reviewBookingId);
                    if (!rb) return null;
                    return (
                      <ReviewForm 
                        booking={{ booking_id: rb.id, service: rb.serviceId || rb.service, user_id: rb.userId }} 
                        onReviewSubmit={(rev) => { onReviewSubmit(rev); setReviewBookingId(null); }} 
                        theme={themeColors} 
                      />
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReviewsList({ reviews, services, lang, theme, onReviewSubmit }) {
  const themeColors = getTheme(theme);
  const [filterRating, setFilterRating] = useState("all");
  const [filterService, setFilterService] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [formRating, setFormRating] = useState(0);
  const [formComment, setFormComment] = useState("");
  const [selectedService, setSelectedService] = useState(services[0]?.id || "");
  const [submitting, setSubmitting] = useState(false);
  
  const filteredReviews = reviews.filter(r => {
    const matchRating = filterRating === "all" || r.rating === parseInt(filterRating);
    const matchService = filterService === "all" || r.serviceId === filterService;
    return matchRating && matchService;
  });

  const serviceMap = {};
  services.forEach(s => { serviceMap[s.id] = s; });

  const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!formRating || !formComment.trim() || !selectedService) {
      toast("Please fill all fields", "error");
      return;
    }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 500));
    const newReview = {
      id: "review_" + Date.now(),
      serviceId: selectedService,
      userId: "current_user",
      rating: formRating,
      comment: formComment,
      userName: "You",
      createdAt: new Date().toISOString()
    };
    onReviewSubmit(newReview);
    setFormRating(0);
    setFormComment("");
    setShowForm(false);
    setSubmitting(false);
    toast("Review submitted successfully!", "success");
  };

  const downloadReviews = () => {
    if (reviews.length === 0) {
      toast("No reviews to download", "error");
      return;
    }
    const csv = [
      ["Service", "Rating", "Comment", "User", "Date"].join(","),
      ...reviews.map(r => [
        `"${serviceMap[r.serviceId]?.name || "Unknown"}"`,
        r.rating,
        `"${r.comment.replace(/"/g, '""')}"`,
        `"${r.userName || "Anonymous"}"`,
        new Date(r.createdAt).toLocaleDateString("en-IN")
      ].join(","))
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reviews-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Reviews downloaded successfully!", "success");
  };

  return (
    <div>
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2 style={{ fontFamily: themeColors.font, fontSize: 26, fontWeight: 800, letterSpacing: -1, marginBottom: 4, color: themeColors.text }}>⭐ Community Reviews</h2>
          <p style={{ color: themeColors.muted, fontSize: 14 }}>See what customers say about our services</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            onClick={downloadReviews}
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              border: "none",
              background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`,
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: `0 4px 16px ${themeColors.primary}40`,
              transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = `0 6px 24px ${themeColors.primary}50`; }}
            onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = `0 4px 16px ${themeColors.primary}40`; }}
          >
            📥 Download All
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: "12px 24px",
              borderRadius: 10,
              border: "none",
              background: showForm 
                ? `linear-gradient(135deg, #ff3366 0%, #ff6b5b 100%)`
                : `linear-gradient(135deg, ${themeColors.accent} 0%, ${themeColors.primary} 100%)`,
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: `0 4px 16px ${showForm ? '#ff336640' : themeColors.accent + '40'}`,
              transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = `0 6px 24px ${showForm ? '#ff336650' : themeColors.accent + '50'}`; }}
            onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = `0 4px 16px ${showForm ? '#ff336640' : themeColors.accent + '40'}`; }}
          >
            {showForm ? "✕ Cancel" : "⭐ Start Rate"}
          </button>
        </div>
      </div>

      {/* Submit Review Form */}
      {showForm && (
        <div style={{
          background: `linear-gradient(135deg, ${themeColors.primary}12 0%, ${themeColors.accent}08 100%)`,
          border: `2px solid ${themeColors.primary}40`,
          padding: 28,
          borderRadius: 16,
          marginBottom: 28,
          backdropFilter: "blur(20px)",
          boxShadow: `0 12px 40px ${themeColors.primary}20, inset 0 1px 1px rgba(255,255,255,0.1)`
        }}>
          <h3 style={{ color: themeColors.text, fontSize: 18, fontWeight: 700, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
            ⭐ Share Your Experience
          </h3>
          <form onSubmit={handleSubmitReview}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: themeColors.primary, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Select Service *</label>
              <select
                value={selectedService}
                onChange={e => setSelectedService(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 10,
                  border: `2px solid ${themeColors.primary}40`,
                  background: themeColors.card,
                  color: themeColors.text,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: `0 4px 12px ${themeColors.primary}20`,
                  transition: "all .2s",
                  outline: "none"
                }}
                onFocus={e => { e.target.style.borderColor = `${themeColors.primary}80`; }}
                onBlur={e => { e.target.style.borderColor = `${themeColors.primary}40`; }}
              >
                <option value="">-- Select a Service --</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: themeColors.primary, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>Your Rating *</label>
              <div style={{ display: "flex", gap: 12 }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormRating(star)}
                    style={{
                      fontSize: 36,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      opacity: formRating >= star ? 1 : 0.25,
                      transform: formRating >= star ? "scale(1.15)" : "scale(1)",
                      transition: "all .2s",
                      filter: formRating >= star ? `drop-shadow(0 4px 12px ${themeColors.accent})` : "none",
                      padding: 0
                    }}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              {formRating > 0 && (
                <div style={{ color: themeColors.accent, fontSize: 12, marginTop: 8, fontWeight: 600 }}>
                  ✓ {formRating} out of 5 stars selected
                </div>
              )}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: themeColors.primary, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Your Comment *</label>
              <textarea
                value={formComment}
                onChange={e => setFormComment(e.target.value)}
                placeholder="Share your experience with this service..."
                rows={4}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: 10,
                  border: `2px solid ${themeColors.primary}40`,
                  background: themeColors.surface,
                  color: themeColors.text,
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  resize: "vertical",
                  outline: "none",
                  boxShadow: `inset 0 1px 2px rgba(0,0,0,0.2)`,
                  transition: "all .2s",
                  boxSizing: "border-box"
                }}
                onFocus={e => { e.target.style.borderColor = `${themeColors.primary}80`; e.target.style.boxShadow = `inset 0 1px 2px rgba(0,0,0,0.2), 0 0 12px ${themeColors.primary}30`; }}
                onBlur={e => { e.target.style.borderColor = `${themeColors.primary}40`; e.target.style.boxShadow = `inset 0 1px 2px rgba(0,0,0,0.2)`; }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  padding: "14px",
                  borderRadius: 10,
                  border: `2px solid ${themeColors.primary}40`,
                  background: "transparent",
                  color: themeColors.primary,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all .3s"
                }}
                onMouseEnter={e => { e.target.style.background = `${themeColors.primary}15`; e.target.style.borderColor = `${themeColors.primary}80`; }}
                onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.borderColor = `${themeColors.primary}40`; }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !formRating || !formComment.trim()}
                style={{
                  padding: "14px",
                  borderRadius: 10,
                  border: "none",
                  background: formRating && formComment.trim()
                    ? `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`
                    : `linear-gradient(135deg, ${themeColors.muted}40, ${themeColors.muted}20)`,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: submitting || !formRating || !formComment.trim() ? "not-allowed" : "pointer",
                  boxShadow: formRating && formComment.trim()
                    ? `0 6px 18px ${themeColors.primary}30`
                    : "none",
                  opacity: submitting ? 0.7 : 1,
                  transition: "all .3s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8
                }}
                onMouseEnter={e => { if (formRating && formComment.trim()) { e.target.style.transform = "translateY(-2px)"; } }}
                onMouseLeave={e => { e.target.style.transform = "translateY(0)"; }}
              >
                {submitting ? (
                  <>
                    <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</span>
                    Submitting...
                  </>
                ) : (
                  <>
                    📤 Submit Review
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16, marginBottom: 32 }}>
        {/* Average Rating */}
        <div style={{ background: `linear-gradient(135deg, rgba(0,102,255,0.08) 0%, rgba(255,107,53,0.04) 100%)`, border: `1.5px solid rgba(0,102,255,0.2)`, padding: 20, borderRadius: 14, backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.5)" }}>
          <div style={{ fontSize: 12, color: themeColors.muted, fontWeight: 600, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Average Rating</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: themeColors.primary, marginBottom: 4 }}>{avgRating} ⭐</div>
          <div style={{ fontSize: 12, color: themeColors.muted }}>from {reviews.length} reviews</div>
        </div>

        {/* Total Reviews */}
        <div style={{ background: `linear-gradient(135deg, rgba(0,102,255,0.08) 0%, rgba(255,107,53,0.04) 100%)`, border: `1.5px solid rgba(0,102,255,0.2)`, padding: 20, borderRadius: 14, backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.5)" }}>
          <div style={{ fontSize: 12, color: themeColors.muted, fontWeight: 600, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Total Reviews</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: themeColors.accent }}>{reviews.length}</div>
          <div style={{ fontSize: 12, color: themeColors.muted }}>Customer feedback</div>
        </div>

        {/* 5 Star Count */}
        <div style={{ background: `linear-gradient(135deg, rgba(0,102,255,0.08) 0%, rgba(255,107,53,0.04) 100%)`, border: `1.5px solid rgba(0,102,255,0.2)`, padding: 20, borderRadius: 14, backdropFilter: "blur(10px)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.5)" }}>
          <div style={{ fontSize: 12, color: themeColors.muted, fontWeight: 600, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>5 Star Reviews</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: themeColors.primary }}>{reviews.filter(r => r.rating === 5).length}</div>
          <div style={{ fontSize: 12, color: themeColors.muted }}>Excellent ratings</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom: 28, display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Filter by Rating</label>
          <div style={{ display: "flex", gap: 8 }}>
            {["all", "5", "4", "3", "2", "1"].map(rating => (
              <button
                key={rating}
                onClick={() => setFilterRating(rating)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 8,
                  border: `2px solid ${filterRating === rating ? "#0052ff" : "rgba(0,102,255,0.3)"}`,
                  background: filterRating === rating ? "linear-gradient(135deg, #0052ff 0%, #ff5500 100%)" : "#f0f0f8",
                  color: filterRating === rating ? "#fff" : "#0052ff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all .3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  boxShadow: filterRating === rating ? "0 4px 12px rgba(0,102,255,0.4)" : "none",
                }}
              >
                {rating === "all" ? "All" : rating + "⭐"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0052ff", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Filter by Service</label>
          <select
            value={filterService}
            onChange={e => setFilterService(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: `2px solid #0052ff`,
              background: "#fff",
              color: "#0052ff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,102,255,0.2)",
            }}
          >
            <option value="all">All Services</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px", color: themeColors.muted }}>
          <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.5 }}>📝</div>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: themeColors.text }}>No reviews yet</div>
          <div style={{ fontSize: 14, marginBottom: 20 }}>Be the first to share your experience!</div>
          <button
            onClick={() => setShowForm(true)}
            style={{
              padding: "12px 24px",
              borderRadius: 10,
              border: "none",
              background: `linear-gradient(135deg, ${themeColors.accent} 0%, ${themeColors.primary} 100%)`,
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: `0 4px 16px ${themeColors.accent}40`,
              transition: "all .3s"
            }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.target.style.transform = "translateY(0)"; }}
          >
            ⭐ Write a Review
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {filteredReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(review => {
            const service = serviceMap[review.serviceId];
            return (
              <div
                key={review.id}
                style={{
                  background: `linear-gradient(135deg, ${themeColors.primary}08 0%, ${themeColors.accent}04 100%)`,
                  border: `1.5px solid ${themeColors.primary}20`,
                  padding: 24,
                  borderRadius: 14,
                  backdropFilter: "blur(10px)",
                  boxShadow: `inset 0 1px 1px rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.08)`,
                  transition: "all .3s ease",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = `inset 0 1px 1px rgba(255,255,255,0.1), 0 8px 24px ${themeColors.primary}20`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = `inset 0 1px 1px rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.08)`;
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: themeColors.text, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
                      {service?.icon} {service?.name || "Unknown Service"}
                    </div>
                    <div style={{ fontSize: 12, color: themeColors.muted }}>
                      by {review.userName || "Anonymous"} • {new Date(review.createdAt).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, letterSpacing: 2, marginBottom: 4 }}>
                      {"⭐".repeat(review.rating)}<span style={{ color: themeColors.muted, opacity: 0.3 }}>{"⭐".repeat(5-review.rating)}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: themeColors.accent, background: `${themeColors.accent}20`, padding: "2px 8px", borderRadius: 4 }}>
                      {review.rating}.0/5.0
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: themeColors.text, lineHeight: 1.6, marginBottom: 12, paddingBottom: 12, borderBottom: `1px solid ${themeColors.primary}15` }}>
                  "{review.comment}"
                </div>
                <button
                  onClick={() => {
                    const reviewCSV = `"${service?.name || 'Unknown'}","${review.rating}","${review.comment.replace(/"/g, '""')}","${review.userName || 'Anonymous'}","${new Date(review.createdAt).toLocaleDateString()}"`;
                    const blob = new Blob([reviewCSV], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `review_${review.id.substring(0, 8)}.csv`;
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 6,
                    border: `1px solid ${themeColors.primary}40`,
                    background: "transparent",
                    color: themeColors.primary,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all .2s"
                  }}
                  onMouseEnter={e => { e.target.style.background = `${themeColors.primary}15`; e.target.style.borderColor = `${themeColors.primary}80`; }}
                  onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.borderColor = `${themeColors.primary}40`; }}
                >
                  📥 Download
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProfileView({ user, bookings, lang, theme }) {
  const t = LANGUAGES[lang];
  const themeColors = getTheme(theme);
  return (
    <div style={{ animation: "fadeIn .3s", maxWidth: 500 }} className="profile-grid">
      <h2 style={{ fontFamily: themeColors.font, fontSize: 26, fontWeight: 800, letterSpacing: -1, marginBottom: 28, background: `linear-gradient(135deg, #0052ff 0%, #ff5500 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{t.myProfile}</h2>
      <div style={{ background: "rgba(255,255,255,0.06)", border: `1.5px solid rgba(255,255,255,0.1)`, borderRadius: 16, padding: 28, backdropFilter: "blur(20px)", boxShadow: "0 12px 40px rgba(0,102,255,0.15), inset 0 1px 1px rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: `1px solid rgba(255,255,255,0.05)` }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg, rgba(0,102,255,0.4) 0%, rgba(255,107,53,0.2) 100%)`, border: `2px solid rgba(0,102,255,0.6)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, color: "#fff", boxShadow: "0 4px 16px rgba(0,102,255,0.3)" }}>
            {user.fname?.[0]}{user.lname?.[0]}
          </div>
          <div>
            <div style={{ fontFamily: themeColors.font, fontSize: 20, fontWeight: 800, color: themeColors.text }}>{user.fname} {user.lname}</div>
            <div style={{ fontSize: 13, color: themeColors.muted }}>{t.joinedSince} {user.joined}</div>
          </div>
        </div>
        {[
          [t.email, user.email],
          [t.mobile, user.mobile],
          ["Address", user.address],
          ["City", user.city],
          ["State", user.state],
          ["Pincode", user.pincode],
          [t.totalBookings, bookings.length],
          [t.completed, bookings.filter(b => b.status === "Done").length]
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", borderBottom: `1px solid rgba(255,255,255,0.05)`, fontSize: 14, color: themeColors.text }}>
            <span style={{ color: themeColors.muted, fontWeight: 500 }}>{k}</span>
            <span style={{ fontWeight: 700, color: k.includes("Bookings") || k.includes("completed") ? "#0052ff" : themeColors.text }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPageState] = useState(() => {
    const user = storeGet("currentUser", null);
    const savedPage = storeGet("currentPage", "home");
    // If no user logged in, always show home
    if (!user) return "home";
    // If user is logged in and page is admin/dashboard, restore it
    if ((savedPage === "admin" || savedPage === "dashboard") && user) return savedPage;
    return "home";
  });
  
  const setPage = (p) => {
    setPageState(p);
    storeSave("currentPage", p);
  };
  
  const [user, setUser] = useState(() => storeGet("currentUser", null));
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [lang, setLang] = useState(() => storeGet("language", "en"));
  const [theme, setTheme] = useState(() => "dark");
  useEffect(() => {
    const loadFromSupabase = async () => {
      console.log("🔄 Syncing data from Supabase...");
      try {
        const dbUsers = await syncUsers();
        // Load all users from Supabase
        let finalUsers = [];
        if (dbUsers.length > 0) {
          const formatted = dbUsers.map(u => ({
            id: u.uid, fname: u.fname, lname: u.lname, email: u.email,
            mobile: u.mobile, address: u.address, state: u.state, city: u.city,
            isAdmin: u.isAdmin, password: u.password
          }));
          setUsers(formatted);
          finalUsers = formatted;
        } else {
          // If no users in Supabase, initialize with INITIAL_USERS
          setUsers(INITIAL_USERS);
          finalUsers = INITIAL_USERS;
        }

        // If the user returned from Supabase OAuth is signed in, map or create a local profile and auto-login
        try {
          const userRes = await supabase.auth.getUser();
          const authUser = userRes?.data?.user || null;
          if (authUser) {
            const matched = finalUsers.find(u => (u.email || "").toLowerCase() === (authUser.email || "").toLowerCase());
            if (matched) {
              setUser(matched);
              storeSave("currentUser", matched);
              setPage(matched.isAdmin ? "admin" : "dashboard");
            } else {
              const name = authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.user_metadata?.given_name || (authUser.email ? authUser.email.split('@')[0] : 'User');
              const newUser = { id: authUser.id, fname: name, lname: '', email: authUser.email, mobile: '', password: 'oauth-user', address: '', city: '', state: '', joined: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) };
              try { await addUserToDb(newUser); setUsers(prev => [...prev, newUser]); } catch (err) { console.error("❌ Error adding oauth user to DB", err); setUsers(prev => [...prev, newUser]); }
              setUser(newUser);
              storeSave("currentUser", newUser);
              setPage("dashboard");
            }
          }
        } catch (err) {
          console.error("❌ Error checking Supabase auth user:", err);
        }
        
        const dbBookings = await syncBookings();
        if (dbBookings.length > 0) {
          const formatted = dbBookings.map(b => ({
            id: b.booking_id, userId: b.user_id, name: b.name, mobile: b.mobile,
            address: b.address, state: b.state, city: b.city, service: b.service,
            serviceIcon: b.service_icon, serviceColor: b.service_color, datetime: b.datetime,
            date: b.date, time: b.time, meridiem: b.meridiem, days: b.days, desc: b.desc,
            status: b.status, amount: b.amount, createdAt: b.created_at, reviewed: b.reviewed || false
          }));
          setBookings(formatted);
        }
        
        const dbServices = await syncServices();
        if (dbServices.length > 0) {
          const formatted = dbServices.map(s => ({
            id: s.service_id, name: s.name, icon: s.icon, desc: s.desc, base: s.base, color: s.color
          }));
          setServices(formatted);
        } else {
          // Seed initial services if database is empty
          console.log("📦 Seeding initial services to Supabase...");
          for (const svc of INITIAL_SERVICES) {
            try {
              await addServiceToDb(svc);
            } catch (err) {
              console.error("❌ Error seeding service:", svc.name, err);
            }
          }
          setServices(INITIAL_SERVICES);
        }
        
        const dbNotifications = await syncNotifications();
        if (dbNotifications.length > 0) {
          const formatted = dbNotifications.map(n => ({
            id: n.notif_id, bookingId: n.booking_id, userId: n.user_id, action: n.action,
            message: n.message, timestamp: n.created_at, read: n.read
          }));
          setNotifications(formatted);
        }
        const dbReviews = await syncReviews();
        if (dbReviews && dbReviews.length > 0) {
          const formatted = dbReviews.map(r => ({
            id: r.review_id, bookingId: r.booking_id, serviceId: r.service_id,
            userId: r.user_id, rating: r.rating, comment: r.comment, createdAt: r.created_at
          }));
          setReviews(formatted);
        }
        console.log("✅ Data synced from Supabase!");
      } catch (error) {
        console.error("❌ Error loading from Supabase:", error);
      }
    };
    loadFromSupabase();
  }, []);

  // Listen for auth state changes (Google OAuth redirect callback)
  useEffect(() => {
    console.log("🔐 Setting up auth state listener...");
    const unsubscribe = onAuthStateChange(async (event, session) => {
      console.log("🔐 Auth event:", event, "Session:", session?.user?.email || "none");
      
      if (event === 'SIGNED_IN' && session?.user) {
        const authUser = session.user;
        console.log("✅ User signed in via OAuth:", authUser.email);
        
        // Get current users from state
        try {
          const dbUsers = await syncUsers();
          let finalUsers = dbUsers.length > 0 ? dbUsers.map(u => ({
            id: u.uid, fname: u.fname, lname: u.lname, email: u.email,
            mobile: u.mobile, address: u.address, state: u.state, city: u.city,
            isAdmin: u.isAdmin, password: u.password
          })) : INITIAL_USERS;
          
          // Check if user already exists
          const matched = finalUsers.find(u => (u.email || "").toLowerCase() === (authUser.email || "").toLowerCase());
          
          if (matched) {
            console.log("👤 User already exists in database, logging in...");
            setUser(matched);
            storeSave("currentUser", matched);
            setPage(matched.isAdmin ? "admin" : "dashboard");
          } else {
            // Create new user from OAuth data
            const name = authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.user_metadata?.given_name || (authUser.email ? authUser.email.split('@')[0] : 'User');
            const [fname, ...lnameParts] = name.split(' ');
            const newUser = {
              id: authUser.id,
              fname: fname || 'User',
              lname: lnameParts.join(' ') || '',
              email: authUser.email,
              mobile: '',
              password: 'oauth-' + authUser.id.substring(0, 8),
              address: '',
              city: '',
              state: '',
              joined: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })
            };
            
            console.log("📝 Creating new user from OAuth data:", newUser);
            try {
              await addUserToDb(newUser);
              setUsers(prev => [...prev, newUser]);
              console.log("✅ New user added to database");
            } catch (err) {
              console.error("⚠️ Error adding oauth user to DB, using local only:", err);
              setUsers(prev => [...prev, newUser]);
            }
            
            setUser(newUser);
            storeSave("currentUser", newUser);
            setPage("dashboard");
          }
        } catch (err) {
          console.error("❌ Error processing OAuth sign-in:", err);
        }
      } else if (event === 'SIGNED_OUT') {
        console.log("👋 User signed out");
        setUser(null);
        storeSave("currentUser", null);
        storeSave("currentPage", "home");
        setPageState("home");
      }
    });
    
    return () => {
      console.log("🔐 Cleaning up auth listener");
      unsubscribe?.();
    };
  }, []);

  const handleNav = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const handleLogin = (u) => { setUser(u); storeSave("currentUser", u); handleNav(u.isAdmin ? "admin" : "dashboard"); };
  const handleLogout = async () => {
    // Sign out from Supabase
    await signOutUser();
    // Clear local state
    setUser(null);
    storeSave("currentUser", null);
    storeSave("currentPage", "home");
    handleNav("home");
  };
  const handleRegister = async (u) => { 
    try {
      const result = await addUserToDb(u);
      if (result === null) {
        toast("❌ Registration failed. Please try again.", "error");
        return;
      } else {
        console.log("✅ User successfully registered and saved to Supabase");
        setUsers(p => [...p, u]);
        handleLogin(u);
      }
    } catch (err) {
      console.error("❌ Registration error:", err);
      toast("Registration failed. Please try again.", "error");
    }
  };
  const handleBook = async (b) => { 
    try {
      console.log("📥 handleBook called with booking data:", b);
      // Ensure the current user exists in Supabase before saving the booking
      // (satisfies the FK constraint on bookings.user_id = users.uid)
      if (user) {
        console.log("👤 Upserting current user to Supabase:", user.id);
        await upsertUserToDb(user);
      } else {
        console.warn("⚠️ No user found when attempting to book");
        toast("❌ Please log in to make a booking.", "error");
        return;
      }
      console.log("💾 Saving booking to database...");
      const result = await addBookingToDb(b);
      if (result === null) {
        console.error("❌ addBookingToDb returned null - database error occurred");
        toast("❌ Booking failed. Please check browser console and try again.", "error");
        return;
      } else {
        console.log("✅ Booking successfully saved to Supabase:", result);
        // Add to local state immediately
        setBookings(p => {
          const updated = [...p, b];
          console.log("📊 Updated bookings list:", updated.length, "bookings");
          return updated;
        });
        // Show success message
        toast("✅ Your booking has been confirmed! Check 'My Bookings' to see details.", "success");
      }
    } catch (err) {
      console.error("❌ Booking error caught:", err);
      console.error("📋 Error details:", err.message || err);
      toast("Booking failed: " + (err.message || "Unknown error. Please try again."), "error");
    }
  };
  const handleUpdateStatus = async (id, status) => {
    setBookings(p => {
      const updated = p.map(b => b.id === id ? { ...b, status } : b);
      
      const booking = updated.find(b => b.id === id);
      if (booking) {
        const notification = {
          id: "notif-" + Date.now(),
          bookingId: id,
          userId: booking.userId,
          action: status,
          message: `Your booking #${id} status has been updated to ${status}`,
          timestamp: new Date().toISOString(),
          read: false,
        };
        const newNotifications = [...notifications, notification];
        setNotifications(newNotifications);
      }
      return updated;
    });
    
    // 🔄 Update in Supabase with proper error handling
    try {
      await updateBookingStatusInDb(id, status);
      
      const booking = bookings.find(b => b.id === id);
      if (booking) {
        const notification = {
          id: "notif-" + Date.now(),
          bookingId: id,
          userId: booking.userId,
          action: status,
          message: `Your booking #${id} status has been updated to ${status}`,
          timestamp: new Date().toISOString(),
          read: false,
        };
        await addNotificationToDb(notification);
      }
      console.log("✅ Status updated in Supabase");
    } catch (err) {
      console.error("❌ Status update error:", err);
    }
    toast("Status updated!");
  };
  const handleAddService = async (svc) => { 
    try {
      const result = await addServiceToDb(svc);
      if (result === null) {
        toast("❌ Service creation failed. Please try again.", "error");
        return;
      } else {
        console.log("✅ Service successfully saved to Supabase");
        setServices(p => [...p, svc]);
      }
    } catch (err) {
      console.error("❌ Service error:", err);
      toast("Service creation failed.", "error");
    }
  };
  const handleDeleteService = async (id) => { 
    try {
      const result = await deleteServiceFromDb(id);
      if (result === null) {
        toast("⚠️ Delete failed", "warning");
        return;
      } else {
        console.log("✅ Service successfully deleted from Supabase");
        setServices(p => p.filter(s => s.id !== id));
      }
    } catch (err) {
      console.error("❌ Delete service error:", err);
      toast("Delete failed", "error");
    }
  };
  const handleDeleteUser = async (userId) => { 
    try {
      const result = await deleteUserFromDb(userId);
      if (result === null) {
        toast("⚠️ Delete failed", "warning");
        return;
      } else {
        console.log("✅ User successfully deleted from Supabase");
        setUsers(p => p.filter(u => u.id !== userId));
        setBookings(prev => prev.filter(b => b.userId !== userId));
      }
    } catch (err) {
      console.error("❌ Delete user error:", err);
      toast("Delete failed", "error");
    }
  };
  const handleDeleteBooking = async (bookingId) => { 
    try {
      const result = await deleteBookingFromDb(bookingId);
      if (result === null) {
        toast("⚠️ Delete failed", "warning");
        return;
      } else {
        console.log("✅ Booking successfully deleted from Supabase");
        setBookings(p => p.filter(b => b.id !== bookingId));
      }
    } catch (err) {
      console.error("❌ Delete booking error:", err);
      toast("Delete failed", "error");
    }
  };
  
  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await markNotificationReadInDb(notificationId);
      const updated = notifications.map(n => n.id === notificationId ? { ...n, read: true } : n);
      setNotifications(updated);
      console.log("✅ Notification marked as read in Supabase");
    } catch (err) {
      console.error("❌ Mark read error:", err);
    }
  };
  
  const handleDeleteNotification = async (notificationId) => {
    try {
      await deleteNotificationFromDb(notificationId);
      const updated = notifications.filter(n => n.id !== notificationId);
      setNotifications(updated);
      console.log("✅ Notification deleted from Supabase");
    } catch (err) {
      console.error("❌ Delete notification error:", err);
    }
  };
  
  const handleClearAllNotifications = () => {
    setNotifications([]);
    // Note: clearAllNotifications should be added to supabaseClient.js for full Supabase sync
  };

  const handleUserDeleteBooking = async (bookingId) => {
    try {
      const result = await deleteBookingFromDb(bookingId);
      if (result === null) {
        toast("❌ Delete failed", "error");
        return;
      } else {
        toast("✓ Booking deleted successfully", "success");
        console.log("✅ Booking deleted from Supabase");
        setBookings(p => p.filter(b => b.id !== bookingId));
      }
    } catch (err) {
      console.error("❌ Delete booking error:", err);
      toast("Delete failed", "error");
    }
  };
  const handleReviewSubmit = async (review) => {
    try {
      const result = await addReviewToDb(review);
      if (result === null) {
        toast("❌ Review submission failed. Please try again.", "error");
        return;
      }
      setReviews(p => [...p, review]);
      setBookings(p => p.map(b => b.id === review.bookingId ? { ...b, reviewed: true } : b));
      toast("✅ Thank you for your rating!", "success");
    } catch (err) {
      console.error("❌ Review submission error:", err);
      toast("Review submission failed", "error");
    }
  };
  
  const handleDeleteReview = async (reviewId) => {
    try {
      const result = await deleteReviewFromDb(reviewId);
      if (result === null) {
        toast("⚠️ Delete failed", "warning");
        return;
      }
      setReviews(p => p.filter(r => r.id !== reviewId));
      toast("✅ Review deleted successfully", "success");
    } catch (err) {
      console.error("❌ Delete review error:", err);
      toast("Delete failed", "error");
    }
  };

  const handleExportData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      users: users,
      bookings: bookings,
      services: services,
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fixquick-backup-${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Data exported successfully!");
  };

  useEffect(() => { const style = document.createElement("style"); style.innerHTML = CSS; document.head.appendChild(style); }, []);

  return (
    <div style={{ background: "#ffffff", color: getTheme(theme).text }}>
      <Nav page={page} user={user} onNav={handleNav} onLogout={handleLogout} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
      {page === "home" && <HomePage services={services} reviews={reviews} onNav={handleNav} lang={lang} theme={theme} />}
      {page === "login" && <LoginPage users={users} onLogin={handleLogin} onNav={handleNav} lang={lang} theme={theme} />}
      {page === "register" && <RegisterPage onRegister={handleRegister} onNav={handleNav} lang={lang} theme={theme} />}
      {page === "dashboard" && user && !user.isAdmin && <UserDashboard user={user} services={services} bookings={bookings} notifications={notifications} reviews={reviews} onBook={handleBook} onDeleteUserBooking={handleUserDeleteBooking} onMarkNotificationRead={handleMarkNotificationRead} onDeleteNotification={handleDeleteNotification} onClearAllNotifications={handleClearAllNotifications} onLogout={handleLogout} onReviewSubmit={handleReviewSubmit} lang={lang} theme={theme} />}
      {page === "admin" && user?.isAdmin && <AdminDashboard users={users} bookings={bookings} services={services} reviews={reviews} onUpdateStatus={handleUpdateStatus} onAddService={handleAddService} onDeleteService={handleDeleteService} onDeleteUser={handleDeleteUser} onDeleteBooking={handleDeleteBooking} onDeleteReview={handleDeleteReview} onExportData={handleExportData} onLogout={handleLogout} lang={lang} toast={toast} theme={theme} />}
      <Toast />
    </div>
  );
}