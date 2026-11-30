
package com.stockcontrol.stockcontrol.service;

import com.stockcontrol.stockcontrol.model.Produto;
import com.stockcontrol.stockcontrol.repository.ProdutoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository repository;

    public ProdutoService(ProdutoRepository repository) {
        this.repository = repository;
    }

    public void cadastrar(Produto produto) {

        validarProduto(produto);

        Produto existente = repository.buscarPorCodigo(produto.getCodigo());

        if (existente != null) {
            throw new IllegalArgumentException(
                    "Já existe um produto com esse código!"
            );
        }

        repository.salvar(produto);
    }

    public Produto buscarPorCodigo(String codigo) {

        Produto produto = repository.buscarPorCodigo(codigo);

        if (produto == null) {
            throw new IllegalArgumentException(
                    "Produto não encontrado!"
            );
        }

        return produto;
    }

    public List<Produto> listarTodos() {
        return repository.listarTodos();
    }

    public void atualizar(String codigo, Produto produto) {

        buscarPorCodigo(codigo);

        produto.setCodigo(codigo);

        validarProduto(produto);

        repository.atualizar(produto);
    }

    public void excluir(String codigo) {

        buscarPorCodigo(codigo);

        repository.excluir(codigo);
    }

    private void validarProduto(Produto produto) {

        if (produto == null) {
            throw new IllegalArgumentException("Produto inválido!");
        }

        if (produto.getCodigo() == null ||
                produto.getCodigo().isBlank()) {
            throw new IllegalArgumentException(
                    "O código do produto é obrigatório!"
            );
        }

        if (produto.getNome() == null ||
                produto.getNome().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome do produto é obrigatório!"
            );
        }

        if (produto.getPrecoCompra() == null ||
                produto.getPrecoCompra().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "O preço de compra não pode ser negativo!"
            );
        }

        if (produto.getPrecoVenda() == null ||
                produto.getPrecoVenda().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "O preço de venda não pode ser negativo!"
            );
        }

        if (produto.getQuantidade() < 0) {
            throw new IllegalArgumentException(
                    "A quantidade não pode ser negativa!"
            );
        }

        if (produto.getEstoqueMinimo() < 0) {
            throw new IllegalArgumentException(
                    "O estoque mínimo não pode ser negativo!"
            );
        }
    }
}
