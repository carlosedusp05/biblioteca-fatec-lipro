package com.biblioteca.biblioteca_api;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bibliotecarias")
@CrossOrigin(origins = "*")
public class BibliotecariaController {

    private final JdbcTemplate jdbcTemplate;

    public BibliotecariaController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public Object listarBibliotecarias() {
        String sql = """
            SELECT id_bibliotecaria, nome, cargo, email, telefone, cpf, senha
            FROM tb_bibliotecaria
            """;
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> buscarPorId(@PathVariable int id) {
        String sql = """
            SELECT id_bibliotecaria, nome, cargo, email, telefone, cpf, senha
            FROM tb_bibliotecaria
            WHERE id_bibliotecaria = ?
            """;
        var lista = jdbcTemplate.queryForList(sql, id);

        if (lista.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", "Bibliotecária não encontrada."));
        }

        return ResponseEntity.ok(lista.get(0));
    }

    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody Map<String, Object> credenciais) {
        String email = credenciais.get("email") != null ? credenciais.get("email").toString().trim() : "";
        String senha = credenciais.get("senha") != null ? credenciais.get("senha").toString().trim() : "";

        if (email.isEmpty() || senha.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erro", "Informe e-mail e senha."));
        }

        var lista = jdbcTemplate.queryForList(
                "SELECT id_bibliotecaria, nome, email, telefone, cpf, cargo, senha FROM tb_bibliotecaria WHERE LOWER(email) = LOWER(?)",
                email
        );

        if (lista.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("erro", "E-mail ou senha inválidos."));
        }

        var bib = lista.get(0);
        String senhaBanco = bib.get("senha") != null ? bib.get("senha").toString().trim() : "";

        if (!senhaBanco.equals(senha)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("erro", "E-mail ou senha inválidos."));
        }

        return ResponseEntity.ok(bib);
    }
}