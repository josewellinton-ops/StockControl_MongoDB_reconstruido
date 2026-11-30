
package com.stockcontrol.stockcontrol.controller;

import com.stockcontrol.stockcontrol.model.Produto;
import com.stockcontrol.stockcontrol.service.ProdutoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<String> cadastrar(@RequestBody Produto produto) {

        service.cadastrar(produto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("Produto cadastrado com sucesso!");
    }

    @GetMapping
    public ResponseEntity<List<Produto>> listarTodos() {

        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/{codigo}")
    public ResponseEntity<Produto> buscarPorCodigo(
            @PathVariable String codigo) {

        return ResponseEntity.ok(service.buscarPorCodigo(codigo));
    }

    @PutMapping("/{codigo}")
    public ResponseEntity<String> atualizar(
            @PathVariable String codigo,
            @RequestBody Produto produto) {

        service.atualizar(codigo, produto);

        return ResponseEntity.ok("Produto atualizado com sucesso!");
    }

    @DeleteMapping("/{codigo}")
    public ResponseEntity<Void> excluir(
            @PathVariable String codigo) {

        service.excluir(codigo);

        return ResponseEntity.noContent().build();
    }
}
