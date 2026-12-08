const status = document.getElementById("status");
const statusText = document.getElementById("statusText");

export default async function showStatus(text: string) {
  if (status && statusText) {
    statusText.innerHTML = text;
    status.style.opacity = "1";

    await navigator.clipboard.writeText(text);
    setTimeout(() => (status.style.opacity = "0"), 2000);
  }
}
