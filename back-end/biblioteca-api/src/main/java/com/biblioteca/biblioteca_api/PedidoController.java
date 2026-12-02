package com.biblioteca.biblioteca_api;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    private final JdbcTemplate jdbcTemplate;

    public PedidoController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private int parseIntSeguro(Object valor, int padrao) {
        if (valor == null) return padrao;
        try {
            String texto = valor.toString().trim();
            if (texto.isEmpty()) return padrao;
            return Integer.parseInt(texto);
        } catch (NumberFormatException e) {
            return padrao;
        }
    }

    @GetMapping
    public Object listarPedidos() {
        String sql = """
            SELECT p.id_pedido,
                   p.id_cliente,
                   c.nome AS nome_cliente,
                   p.id_livro,
                   l.nome AS nome_livro,
                   l.autor AS autor_livro,
                   p.id_bibliotecaria,
                   b.nome AS nome_bibliotecaria,
                   p.quantidade,
                   p.data_pedido,
                   p.data_devolucao
            FROM tb_pedidos p
            JOIN tb_cliente c ON p.id_cliente = c.id_cliente
            JOIN tb_livros l ON p.id_livro = l.id_livro
            JOIN tb_bibliotecaria b ON p.id_bibliotecaria = b.id_bibliotecaria
            ORDER BY p.id_pedido DESC
            """;
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> buscarPorId(@PathVariable int id) {
        String sql = """
            SELECT id_cliente, id_livro, id_bibliotecaria, quantidade, data_pedido, data_devolucao
            FROM tb_pedidos
            WHERE id_pedido = ?
            """;

        var lista = jdbcTemplate.queryForList(sql, id);

        if (lista.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", "Pedido não encontrado."));
        }
        return ResponseEntity.ok(lista.get(0));
    }

    @PostMapping("/formulario")
    @Transactional
    public ResponseEntity<Object> criarPedidoPeloFormulario(@RequestBody Map<String, Object> dados) {
        String nomeCliente = dados.get("nome_cliente") != null ? dados.get("nome_cliente").toString().trim() : "";
        String telefoneCliente = dados.get("telefone_cliente") != null ? dados.get("telefone_cliente").toString().trim() : "";
        String nomeLivro = dados.get("nome_livro") != null ? dados.get("nome_livro").toString().trim() : "";
        String autorLivro = dados.get("autor_livro") != null ? dados.get("autor_livro").toString().trim() : "";
        String dataPedido = dados.get("data_pedido") != null ? dados.get("data_pedido").toString().trim() : "";
        String dataDevolucao = dados.get("data_devolucao") != null ? dados.get("data_devolucao").toString().trim() : "";
        int quantidade = parseIntSeguro(dados.get("quantidade"), 1);

        if (nomeCliente.isEmpty() || telefoneCliente.isEmpty() || nomeLivro.isEmpty()
                || dataPedido.isEmpty() || dataDevolucao.isEmpty() || quantidade <= 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erro", "Preencha nome, telefone, livro, quantidade, data do pedido e data prevista."));
        }

        // 1. Busca cliente por nome ou cria se ainda não existir
        var clientes = jdbcTemplate.queryForList(
                "SELECT id_cliente FROM tb_cliente WHERE LOWER(nome) = LOWER(?)",
                nomeCliente
        );

        int idCliente;
        if (!clientes.isEmpty()) {
            idCliente = Integer.parseInt(clientes.get(0).get("id_cliente").toString());
        } else {
            jdbcTemplate.update(
                    "INSERT INTO tb_cliente (nome, telefone) VALUES (?, ?)",
                    nomeCliente,
                    telefoneCliente
            );
            Integer novoId = jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
            idCliente = novoId != null ? novoId : 0;
        }

        // 2. Busca livro pelo nome (e autor, se informado)
        var livros = autorLivro.isEmpty()
                ? jdbcTemplate.queryForList(
                        "SELECT id_livro, qtd_disponivel FROM tb_livros WHERE LOWER(nome) = LOWER(?)",
                        nomeLivro
                  )
                : jdbcTemplate.queryForList(
                        "SELECT id_livro, qtd_disponivel FROM tb_livros WHERE LOWER(nome) = LOWER(?) AND LOWER(autor) = LOWER(?)",
                        nomeLivro,
                        autorLivro
                  );

        if (livros.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", "Livro não encontrado no acervo."));
        }

        int idLivro = Integer.parseInt(livros.get(0).get("id_livro").toString());
        int qtdDisponivel = Integer.parseInt(livros.get(0).get("qtd_disponivel").toString());

        if (qtdDisponivel < quantidade) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", "Estoque disponível insuficiente para este pedido."));
        }

        int idBibliotecaria = parseIntSeguro(dados.get("id_bibliotecaria"), 1);

        jdbcTemplate.update(
                """
                INSERT INTO tb_pedidos
                  (id_cliente, id_livro, id_bibliotecaria, quantidade, data_pedido, data_devolucao)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                idCliente,
                idLivro,
                idBibliotecaria,
                quantidade,
                dataPedido,
                dataDevolucao
        );

        jdbcTemplate.update(
                "UPDATE tb_livros SET qtd_disponivel = qtd_disponivel - ? WHERE id_livro = ?",
                quantidade,
                idLivro
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensagem", "Pedido registrado com sucesso!"));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Object> criarPedido(@RequestBody Map<String, Object> pedido) {
        if (pedido.get("id_cliente") == null || pedido.get("id_livro") == null
                || pedido.get("id_bibliotecaria") == null
                || pedido.get("data_pedido") == null || pedido.get("data_pedido").toString().isBlank()
                || pedido.get("data_devolucao") == null || pedido.get("data_devolucao").toString().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erro", "Preencha id_cliente, id_livro, id_bibliotecaria, data_pedido e data_devolucao."));
        }

        int idCliente = Integer.parseInt(pedido.get("id_cliente").toString());
        int idLivro = Integer.parseInt(pedido.get("id_livro").toString());
        int idBibliotecaria = Integer.parseInt(pedido.get("id_bibliotecaria").toString());
        int quantidade = pedido.containsKey("quantidade") && pedido.get("quantidade") != null
                ? Integer.parseInt(pedido.get("quantidade").toString())
                : 1;

        String dataPedido = pedido.get("data_pedido").toString();
        String dataDevolucao = pedido.get("data_devolucao").toString();

        if (quantidade <= 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erro", "A quantidade deve ser maior que zero."));
        }

        var livros = jdbcTemplate.queryForList(
                "SELECT qtd_disponivel FROM tb_livros WHERE id_livro = ?",
                idLivro
        );

        if (livros.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", "Livro não encontrado."));
        }

        int qtdDisponivel = Integer.parseInt(livros.get(0).get("qtd_disponivel").toString());
        if (qtdDisponivel < quantidade) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", "Estoque disponível insuficiente para este pedido."));
        }

        String insertSql = """
            INSERT INTO tb_pedidos
              (id_cliente, id_livro, id_bibliotecaria, quantidade, data_pedido, data_devolucao)
            VALUES (?, ?, ?, ?, ?, ?)
            """;

        jdbcTemplate.update(
                insertSql,
                idCliente,
                idLivro,
                idBibliotecaria,
                quantidade,
                dataPedido,
                dataDevolucao
        );

        jdbcTemplate.update(
                "UPDATE tb_livros SET qtd_disponivel = qtd_disponivel - ? WHERE id_livro = ?",
                quantidade,
                idLivro
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensagem", "Pedido criado com sucesso!"));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Object> excluirPedido(@PathVariable int id) {
        var pedidos = jdbcTemplate.queryForList(
                "SELECT id_livro, quantidade FROM tb_pedidos WHERE id_pedido = ?",
                id
        );

        if (pedidos.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", "Pedido não encontrado."));
        }

        int idLivro = Integer.parseInt(pedidos.get(0).get("id_livro").toString());
        int quantidade = Integer.parseInt(pedidos.get(0).get("quantidade").toString());

        jdbcTemplate.update("DELETE FROM tb_pedidos WHERE id_pedido = ?", id);
        jdbcTemplate.update(
                "UPDATE tb_livros SET qtd_disponivel = qtd_disponivel + ? WHERE id_livro = ?",
                quantidade,
                idLivro
        );

        return ResponseEntity.ok(Map.of("mensagem", "Pedido excluído e estoque atualizado com sucesso!"));
    }
}