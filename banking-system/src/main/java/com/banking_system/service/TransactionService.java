
package com.banking_system.service;

import com.banking_system.entity.BankTransaction;
import com.banking_system.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(
            TransactionRepository transactionRepository) {

        this.transactionRepository = transactionRepository;
    }

    // SAVE TRANSACTION
    public void saveTransaction(
            Long accountId,
            String type,
            BigDecimal amount) {

        BankTransaction transaction = new BankTransaction();

        transaction.setAccountId(accountId);
        transaction.setType(type);
        transaction.setAmount(amount);

        transactionRepository.save(transaction);
    }

    // GET TRANSACTION HISTORY
    public List<BankTransaction> getHistory(Long accountId) {

        return transactionRepository
                .findByAccountIdOrderByCreatedAtDesc(accountId);
    }
}
