
package com.banking_system.controller;

import com.banking_system.entity.BankTransaction;
import com.banking_system.service.AccountService;
import com.banking_system.service.TransactionService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final AccountService accountService;

    public TransactionController(
            TransactionService transactionService,
            AccountService accountService) {

        this.transactionService = transactionService;
        this.accountService = accountService;
    }

    // GET TRANSACTION HISTORY WITH OWNERSHIP CHECK
    @GetMapping("/account/{accountId}")
    public List<BankTransaction> getHistory(
            @PathVariable Long accountId,
            Authentication authentication) {

        String username = authentication.getName();

        String role = authentication.getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        // Check account ownership
        accountService.getAccountForUser(
                accountId,
                username,
                role
        );

        // Return transaction history
        return transactionService.getHistory(accountId);
    }
}
