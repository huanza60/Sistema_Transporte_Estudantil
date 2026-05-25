export type DadosSessao = { id: number; nome: string; email: string; perfil: string };

export function obterSessaoCliente(): DadosSessao | null {
  try {
    const cookies = document.cookie.split("; ");
    const sessaoCookie = cookies.find(c => c.startsWith("sessao="));
    if (!sessaoCookie) return null;
    const value = sessaoCookie.split("=")[1];
    const json = decodeURIComponent(atob(value).split("").map(c =>
      "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(""));
    return JSON.parse(json);
  } catch {
    return null;
  }
}
