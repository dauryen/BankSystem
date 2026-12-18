
package com.banking_system.controller;

import com.banking_system.dto.AccountRequestDTO;
import com.banking_system.dto.AccountResponseDTO;
import com.banking_system.entity.Account;
import com.banking_system.entity.BankTransaction;
import com.banking_system.service.AccountService;
import com.banking_system.service.TransactionService;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;
    private final TransactionService transactionService;

    public AccountController(
            AccountService accountService,
            TransactionService transactionService) {

        this.accountService = accountService;
        this.transactionService = transactionService;
    }

    // 1. CREATE ACCOUNT
    @PostMapping
    public AccountResponseDTO createAccount(
            @Valid @RequestBody AccountRequestDTO request,
            Authentication authentication) {

        Account account = accountService.createAccount(
                request.accountHolder(),
                authentication.getName()
        );

        return toDTO(account);
    }

    // 2. GET ALL ACCOUNTS
    @GetMapping
    public List<AccountResponseDTO> getAllAccounts(
            Authentication authentication) {

        String username = authentication.getName();
        String role = getRole(authentication);

        return accountService.getAllAccounts(username, role)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // 3. GET ACCOUNT BY ID
    @GetMapping("/{id}")
    public AccountResponseDTO getAccount(
            @PathVariable Long id,
            Authentication authentication) {

        Account account = accountService.getAccountForUser(
                id,
                authentication.getName(),
                getRole(authentication)
        );

        return toDTO(account);
    }

    // 4. DEPOSIT
    @PostMapping("/{id}/deposit")
    public AccountResponseDTO deposit(
            @PathVariable Long id,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        Account account = accountService.deposit(
                id,
                amount,
                authentication.getName(),
                getRole(authentication)
        );

        return toDTO(account);
    }

    // 5. WITHDRAW
    @PostMapping("/{id}/withdraw")
    public AccountResponseDTO withdraw(
            @PathVariable Long id,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        Account account = accountService.withdraw(
                id,
                amount,
                authentication.getName(),
                getRole(authentication)
        );

        return toDTO(account);
    }

    // 6. TRANSFER BY ACCOUNT ID
    @PostMapping("/transfer")
    public String transfer(
            @RequestParam Long fromId,
            @RequestParam Long toId,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        accountService.transfer(
                fromId,
                toId,
                amount,
                authentication.getName(),
                getRole(authentication)
        );

        return "Transfer successful";
    }

    // 7. TRANSFER BY ACCOUNT NUMBER
    @PostMapping("/{id}/transfer")
    public String transferByAccountNumber(
            @PathVariable Long id,
            @RequestParam String toAccountNumber,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        accountService.transferByAccountNumber(
                id,
                toAccountNumber,
                amount,
                authentication.getName(),
                getRole(authentication)
        );

        return "Transfer successful";
    }

    // 8. TRANSACTION HISTORY
    @GetMapping("/{id}/transactions")
    public List<BankTransaction> getTransactions(
            @PathVariable Long id,
            Authentication authentication) {

        accountService.getAccountForUser(
                id,
                authentication.getName(),
                getRole(authentication)
        );

        return transactionService.getHistory(id);
    }

    // 9. GET ROLE
    private String getRole(Authentication authentication) {

        return authentication.getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");
    }

    // 10. ENTITY TO DTO
    private AccountResponseDTO toDTO(Account account) {

        return new AccountResponseDTO(
                account.getId(),
                account.getAccountHolder(),
                account.getAccountNumber(),
                account.getBalance()
        );
    }
}
