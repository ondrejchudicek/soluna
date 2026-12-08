const status = document.getElementById("status");

export default async function showStatus(text: string) {
  if (status) {
    status.innerHTML = text;
    status.style.opacity = "1";

    await navigator.clipboard.writeText(text);
    setTimeout(() => (status.style.opacity = "0"), 2000);
  }
}
