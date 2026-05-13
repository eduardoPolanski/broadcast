type MaybeFirebaseError = {
  code?: string;
  message?: string;
};

const authMessages: Record<string, string> = {
  "auth/email-already-in-use": "Este e-mail já está em uso.",
  "auth/invalid-credential": "E-mail ou senha inválidos.",
  "auth/invalid-email": "Informe um e-mail válido.",
  "auth/invalid-login-credentials": "E-mail ou senha inválidos.",
  "auth/network-request-failed": "Não foi possível conectar. Verifique sua internet.",
  "auth/too-many-requests": "Muitas tentativas. Tente novamente em instantes.",
  "auth/weak-password": "A senha precisa ser mais forte.",
  "auth/user-disabled": "Esta conta está desativada.",
  "auth/user-not-found": "E-mail ou senha inválidos.",
  "auth/wrong-password": "E-mail ou senha inválidos.",
};

const firestoreMessages: Record<string, string> = {
  "permission-denied": "Você não tem permissão para executar esta ação.",
  "unavailable": "O serviço está indisponível no momento. Tente novamente.",
};

export const getFirebaseErrorMessage = (
  error: unknown,
  fallback = "Ocorreu um erro. Tente novamente.",
): string => {
  if (!error || typeof error !== "object") {
    return fallback;
  }

  const { code, message } = error as MaybeFirebaseError;

  if (code && authMessages[code]) {
    return authMessages[code];
  }

  if (code && firestoreMessages[code]) {
    return firestoreMessages[code];
  }

  if (typeof message === "string") {
    if (message.includes("The query requires an index")) {
      return "Esta consulta precisa de um índice no Firestore para funcionar.";
    }

    if (message.includes("Missing or insufficient permissions")) {
      return "Você não tem permissão para executar esta ação.";
    }

    if (message.includes("network")) {
      return "Não foi possível concluir a operação por instabilidade na conexão.";
    }
  }

  return fallback;
};

