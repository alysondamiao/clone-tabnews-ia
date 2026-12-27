import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("Rotas da aplicação", () => {
  test('GET / deve retornar status 200 e exibir "Em construção"', async () => {
    const response = await fetch(`${baseUrl}/`);
    const responseBody = await response.text();

    expect(response.status).toBe(200);
    expect(responseBody).toContain("Em construção");
  });

  test("GET em endereço inexistente deve retornar status 404", async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
