import { describe, expect, inject, test, vi } from "vitest";

const baseUrl = inject("baseUrl");
const unusedVariable = "variavel-nao-usada";

vi.mock("pg");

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

  test("teste com expect que nunca é executado", () => {
    for (const item of []) {
      expect(item).toBeDefined();
    }
  });
});
