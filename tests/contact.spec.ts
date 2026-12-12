import { expect, test, type Page } from "@playwright/test";

async function fillContactForm(page: Page) {
  await page.goto("/#contacto");
  await page.getByLabel("Nombre Completo").fill("María García");
  await page.getByLabel("Correo Electrónico").fill("maria@example.com");
  await page.getByLabel("Mensaje Detallado").fill("Hola, Jorge. ¿Hablamos de un proyecto?");
}

test("confirma el envío en un diálogo y devuelve el foco al cerrar", async ({ page }) => {
  await fillContactForm(page);
  const submit = page.getByRole("button", { name: "Enviar Mensaje" });
  const request = page.waitForRequest((request) => request.method() === "POST");
  await page.route("/", (route) =>
    route.request().method() === "POST" ? route.fulfill({ status: 200 }) : route.continue()
  );
  await submit.click();

  const fields = new URLSearchParams((await request).postData() ?? "");
  expect(fields.get("form-name")).toBe("contact");
  expect(fields.get("bot-field")).toBe("");
  expect(fields.get("name")).toBe("María García");
  expect(fields.get("email")).toBe("maria@example.com");
  expect(fields.get("message")).toBe("Hola, Jorge. ¿Hablamos de un proyecto?");

  const dialog = page.getByRole("dialog", { name: "¡Gracias por escribirme!" });
  const close = dialog.getByRole("button", { name: "Cerrar" });
  await expect(page).toHaveURL(/\/#contacto$/);
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("cursor", "pointer");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(submit).toBeFocused();
  await expect(page.getByLabel("Mensaje Detallado")).toHaveValue("");
});

test("conserva los datos y permite reintentar si Netlify devuelve un error", async ({ page }) => {
  await fillContactForm(page);
  let submissions = 0;
  await page.route("/", (route) => {
    if (route.request().method() !== "POST") return route.continue();
    return route.fulfill({ status: ++submissions === 1 ? 500 : 200 });
  });

  const submit = page.getByRole("button", { name: "Enviar Mensaje" });
  const dialog = page.getByRole("dialog");
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("No se pudo enviar el mensaje. Inténtalo de nuevo.");
  await expect(dialog).toBeHidden();
  await expect(page.getByLabel("Mensaje Detallado")).toHaveValue("Hola, Jorge. ¿Hablamos de un proyecto?");
  await expect(submit).toBeEnabled();

  await submit.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(dialog).toBeHidden();
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el formulario prerenderizado puede enviarse a la página de agradecimiento", async ({ page }) => {
    await fillContactForm(page);
    const form = page.locator('form[name="contact"]');
    await expect(form).toHaveAttribute("data-netlify", "true");
    await expect(form).toHaveAttribute("netlify-honeypot", "bot-field");

    await page.route("**/gracias/", async (route) => {
      expect(route.request().method()).toBe("POST");
      await route.fulfill({ response: await page.request.get("/gracias/") });
    });

    await form.getByRole("button", { name: "Enviar Mensaje" }).click();
    await expect(page).toHaveURL(/\/gracias\/$/);
    await expect(page.getByRole("heading", { name: "¡Gracias por escribirme!" })).toBeVisible();
  });
});
