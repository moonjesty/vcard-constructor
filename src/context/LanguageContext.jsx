import React, { createContext, useState, useEffect } from "react";

export const LanguageContext = createContext();

const translations = {
  pl: {
    welcome: "Witaj,",
    logout: "Wyloguj się",
    cancel: "Anuluj",
    confirmLogout: "Potwierdź wylogowanie",
    areYouSure: "Czy na pewno chcesz się wylogować?",
    users: "Użytkownicy",
    searchUsers: "Szukaj użytkowników",
    addVcard: "Dodaj V-Card",
    noVcards: "Brak wizytówek dla tego użytkownika.",
    noUsers: "Nie znaleziono użytkowników.",
    loading: "Ładowanie danych...",
    setDefault: "Ustaw jako domyślną",
    default: "Domyślna",

    /*AddUserForm*/
    addUser: "Dodaj użytkownika",
    nickname: "Nick",
    adding: "Dodawanie...",
    userAdded: "Użytkownik został dodany.",

    /*DeleteForm*/
    deleteVcard: "Usuń V-Card",
    confirmDeleteVcard: "Czy na pewno chcesz usunąć tę V-Card?",
    delete: "Usuń",

    /*LimitForm*/
    limitTitle: "Limit osiągnąty",
    limitMessage:
      "Mozesz utworzyć maksymalnie 3 V-Cards dla kazdego użytkownika.",

    /*PreviewWarningModal*/
    previewMessage: "Możesz zobaczyć tylko domyślną V-Card.",
    warning: "Ostrzeżenie",
    ok: "OK",

    /*Constructor*/
    editVcard: "Edytuj swoją V-Card",
    createVcard: "Utwórz swoją V-Card",
    generalInfo: "Informacje ogólne",
    design: "Projekt",
    personalInfo: "Informacje osobiste",
    contactDetails: "Dane kontaktowe",
    socialMedia: "Media społecznościowe",
    enterSocialLink: "Wprowadź link lub nazwę użytkownika {{label}}",
    vcardTitle: "Tytuł V-Card",
    slug: "Slug",
    oneColor: "Jeden kolor",
    gradient: "Gradient",
    primaryColor: "Kolor główny",
    secondaryColor: "Kolor dodatkowy",
    fontStyle: "Styl czcionki",
    uploadPhoto: "Prześlij swoje zdjęcie",
    remove: "Usuń",
    name: "Imię",
    surname: "Nazwisko",
    specialty: "Specjalizacja",
    phone: "Telefon",
    phones: "Numery telefonów",
    email: "Email",
    emails: "Adresy email",
    website: "Strona internetowa",
    websites: "Strony internetowe",
    about: "O mnie",
    add: "Dodaj",
    save: "Zapisz",
    saving: "Zapisywanie...",
    preview: "Podgląd",
    fieldRequired: "To pole jest wymagane.",
    invalidSlug: "Slug może zawierać tylko litery łacińskie, cyfry i myślniki.",
    slugTooShort: "Slug musi mieć co najmniej 3 znaki.",
    slugTooLong: "Slug musi mieć maksymalnie 25 znaków.",
    phoneRequired: "Musisz podać co najmniej jeden numer telefonu.",
    phoneInvalid: "Nieprawidłowy format numeru telefonu.",
    emailRequired: "Musisz podać co najmniej jeden adres e-mail.",
    emailInvalid: "Nieprawidłowy format adresu e-mail.",
    websiteRequired: "Musisz podać co najmniej jedną stronę internetową.",
    websiteInvalid: "Nieprawidłowy format strony internetowej.",
    enterLink: "Wpisz link do",
    resetForm: "Resetuj formularz",
    call: "Zadzwoni",

    /*UserCabinet*/
    myVcards: "Moje V-Cardy",
    edit: "Edytuj",
    failedLoad:
      "Nie udało się załadować danych użytkownika. Spróbuj ponownie później.",
    failedDelete: "Nie udało się usunąć wizytówki. Spróbuj ponownie.",
    deleteConfirm: "Czy na pewno chcesz usunąć tę wizytówkę?",
    userNotAuthorized: "Użytkownik nie jest zalogowany.",
    noToken: "Brak tokenu autoryzacji.",
    redirecting: "Przekierowanie do strony logowania...",

    /*Authorization*/
    login: "Zaloguj się",
    enterEmail: "np. user@example.com",
    password: "Hasło",
    enterPassword: "Wpisz swoje hasło",
    invalidPassword: "Hasło musi mieć co najmniej 6 znaków.",
    submitting: "Przesyłanie...",
    successLogin: "Pomyślnie zalogowano!",
    validationError: "Błąd walidacji",
    incorrectEmailOrPassword: "Niepoprawny email lub hasło.",
    unexpectedError: "Nieoczekiwany błąd",
    networkError: "Błąd sieci lub serwera. Spróbuj ponownie później.",
  },

  en: {
    welcome: "Welcome,",
    logout: "Log out",
    cancel: "Cancel",
    confirmLogout: "Confirm logout",
    areYouSure: "Are you sure you want to log out?",
    users: "Users",
    searchUsers: "Search users",
    addVcard: "Add V-Card",
    noVcards: "No V-Cards for this user.",
    noUsers: "No users found.",
    loading: "Loading data...",
    setDefault: "Set as default",
    default: "Default",

    /*AddUserForm*/
    addUser: "Add user",
    nickname: "Nickname",
    adding: "Adding...",
    userAdded: "User added.",

    /*DeleteForm*/
    deleteVcard: "Delete V-Card",
    confirmDeleteVcard: "Are you sure you want to delete this V-Card?",
    delete: "Delete",

    /*LimitForm*/
    limitTitle: "Limit Reached",
    limitMessage: "You can create a maximum of 3 V-Cards for each user.",

    /*PreviewWarningModal*/
    previewMessage: "You can preview only the default card.",
    warning: "Warning",
    ok: "OK",

    /*Constructor*/
    editVcard: "Edit your V-Card",
    createVcard: "Create your V-Card",
    generalInfo: "General Info",
    design: "Design",
    personalInfo: "Personal Information",
    contactDetails: "Contact Details",
    socialMedia: "Social Media",
    enterSocialLink: "Enter {{label}} link or username",
    vcardTitle: "V-Card title",
    slug: "Slug",
    oneColor: "One color",
    gradient: "Gradient",
    primaryColor: "Primary color",
    secondaryColor: "Secondary color",
    fontStyle: "Font style",
    uploadPhoto: "Upload your photo",
    remove: "Remove",
    name: "Name",
    surname: "Surname",
    specialty: "Specialty",
    phone: "Phone",
    phones: "Phone numbers",
    email: "Email",
    emails: "Emails",
    website: "Website",
    websites: "Websites",
    about: "About",
    add: "Add",
    save: "Save",
    saving: "Saving...",
    preview: "Preview",
    fieldRequired: "Field is required.",
    invalidSlug: "Slug must contain only Latin letters, numbers, and hyphens.",
    slugTooShort: "Slug must be at least 3 characters long.",
    slugTooLong: "Slug must be at most 25 characters long.",
    phoneRequired: "Need to specify at least one phone number.",
    phoneInvalid: "Invalid phone number format.",
    emailRequired: "Need to specify at least one email.",
    emailInvalid: "Invalid email format.",
    websiteRequired: "Need to specify at least one website.",
    websiteInvalid: "Invalid website format.",
    enterLink: "Enter link to",
    resetForm: "Reset form",
    call: "Call",

    /*UserCabinet*/
    myVcards: "My V-Cards",
    edit: "Edit",
    failedLoad: "Failed to load user data. Please try again later.",
    failedDelete: "Failed to delete the card. Please try again.",
    deleteConfirm: "Are you sure you want to delete this V-Card?",
    userNotAuthorized: "User is not authorized.",
    noToken: "No auth token found.",
    redirecting: "Redirecting to login page...",

    /*Authorization*/
    login: "Log in",
    enterEmail: "e.g. user@example.com",
    password: "Password",
    enterPassword: "Enter your password",
    invalidPassword: "Password must be at least 6 characters.",
    submitting: "Submitting...",
    successLogin: "Successfully logged in!",
    validationError: "Validation error",
    incorrectEmailOrPassword: "Incorrect email or password.",
    unexpectedError: "Unexpected error",
    networkError: "Network or server error. Please try again later.",
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("pl");

  useEffect(() => {
    const savedLang = localStorage.getItem("language");
    if (savedLang) setLanguage(savedLang);
  }, []);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
