package com.biblioteca.biblioteca_api;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
            SELECT id_bibliotecaria, nome, cargo, email, telefone, cpf
            FROM tb_bibliotecaria
            """;
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> buscarPorId(@PathVariable int id) {
        String sql = """
            SELECT id_bibliotecaria, nome, cargo, email, telefone, cpf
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
}