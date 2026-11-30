
package com.stockcontrol.stockcontrol.controller;

import com.stockcontrol.stockcontrol.model.Movimentacao;
import com.stockcontrol.stockcontrol.model.Produto;
import com.stockcontrol.stockcontrol.service.EstoqueService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque")
public class EstoqueController {

    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @PostMapping("/entrada/{codigo}")
    public ResponseEntity<String> registrarEntrada(
            @PathVariable String codigo,
            @RequestParam int quantidade) {

        service.registrarEntrada(codigo, quantidade);

        return ResponseEntity.ok(
                "Entrada registrada com sucesso!"
        );
    }

    @PostMapping("/saida/{codigo}")
    public ResponseEntity<String> registrarSaida(
            @PathVariable String codigo,
            @RequestParam int quantidade) {

        service.registrarSaida(codigo, quantidade);

        return ResponseEntity.ok(
                "Saída registrada com sucesso!"
        );
    }

    @GetMapping("/historico")
    public ResponseEntity<List<Movimentacao>> listarHistorico() {

        return ResponseEntity.ok(service.listarHistorico());
    }

    @GetMapping("/baixo")
    public ResponseEntity<List<Produto>> listarEstoqueBaixo() {

        return ResponseEntity.ok(service.listarEstoqueBaixo());
    }
    @DeleteMapping("/historico")
    public ResponseEntity<String> excluirHistorico() {

        service.excluirHistorico();

        return ResponseEntity.ok("Histórico excluído com sucesso!");
    }
}
