package com.biblioteca.biblioteca_api;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "*")
public class LivroController {

    private final JdbcTemplate jdbcTemplate;

    public LivroController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public Object listarLivros() {
        String sql = """
            SELECT id_livro, nome, autor, ano, editora, genero,
                   qtd_estoque, qtd_disponivel, prateleira, corredor, estante, status
            FROM tb_livros
            """;
        return jdbcTemplate.queryForList(sql);
    }

    @PostMapping
    public ResponseEntity<Object> cadastrarLivro(@RequestBody Map<String, Object> livro) {
        int qtdEstoque = Integer.parseInt(livro.get("qtd_estoque").toString());
        int qtdDisponivel = livro.containsKey("qtd_disponivel") && livro.get("qtd_disponivel") != null
                ? Integer.parseInt(livro.get("qtd_disponivel").toString())
                : qtdEstoque;

        String sql = """
            INSERT INTO tb_livros
              (nome, autor, ano, editora, genero, qtd_estoque, qtd_disponivel, prateleira, corredor, estante)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(
            sql,
            livro.get("nome"),
            livro.get("autor"),
            livro.get("ano"),
            livro.get("editora"),
            livro.get("genero"),
            qtdEstoque,
            qtdDisponivel,
            livro.get("prateleira"),
            livro.get("corredor"),
            livro.get("estante")
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensagem", "Livro cadastrado com sucesso!"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> deletarLivro(@PathVariable int id) {
        try {
            int linhasAfetadas = jdbcTemplate.update("DELETE FROM tb_livros WHERE id_livro = ?", id);

            if (linhasAfetadas == 0) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("erro", "Livro não encontrado."));
            }

            return ResponseEntity.ok(Map.of("mensagem", "Livro excluído com sucesso!"));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", "Não é possível excluir este livro porque existem pedidos vinculados a ele."));
        }
    }
}