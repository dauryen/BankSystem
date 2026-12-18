
package com.banking_system.service;

import com.banking_system.entity.Account;
import com.banking_system.entity.AppUser;
import com.banking_system.exception.AccessDeniedException;
import com.banking_system.exception.ResourceNotFoundException;
import com.banking_system.repository.AccountRepository;
import com.banking_system.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public AccountService(
            AccountRepository accountRepository,
            TransactionService transactionService,
            UserRepository userRepository) {

        this.accountRepository = accountRepository;
        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    // 1. CREATE ACCOUNT
    public Account createAccount(String holder, String username) {

        if (holder == null || holder.isBlank()) {
            throw new RuntimeException("Account holder is required");
        }

        AppUser owner = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Account account = new Account();

        account.setAccountHolder(holder);

        account.setAccountNumber(
                UUID.randomUUID().toString()
                        .replace("-", "")
                        .substring(0, 12)
        );

        account.setBalance(BigDecimal.ZERO);
        account.setOwner(owner);

        return accountRepository.save(account);
    }

    // 2. GET ALL ACCOUNTS BY ROLE
    public List<Account> getAllAccounts(
            String username,
            String role) {

        if ("ADMIN".equals(role)) {
            return accountRepository.findAll();
        }

        return accountRepository.findByOwner_Username(username);
    }

    // 3. GET ACCOUNT BY ID
    public Account getAccount(Long id) {

        return accountRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Account not found"));
    }

    // 4. GET ACCOUNT WITH OWNERSHIP CHECK
    public Account getAccountForUser(
            Long id,
            String username,
            String role) {

        Account account = getAccount(id);

        if ("ADMIN".equals(role)) {
            return account;
        }

        if (account.getOwner() == null ||
                !account.getOwner().getUsername().equals(username)) {

            throw new AccessDeniedException("Access denied");
        }

        return account;
    }

    // 5. DEPOSIT
    @Transactional
    public Account deposit(
            Long id,
            BigDecimal amount,
            String username,
            String role) {

        validateAmount(amount);

        Account account = getAccountForUser(
                id, username, role
        );

        account.setBalance(
                account.getBalance().add(amount)
        );

        accountRepository.save(account);

        transactionService.saveTransaction(
                id, "DEPOSIT", amount
        );

        return account;
    }

    // 6. WITHDRAW
    @Transactional
    public Account withdraw(
            Long id,
            BigDecimal amount,
            String username,
            String role) {

        validateAmount(amount);

        Account account = getAccountForUser(
                id, username, role
        );

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        account.setBalance(
                account.getBalance().subtract(amount)
        );

        accountRepository.save(account);

        transactionService.saveTransaction(
                id, "WITHDRAW", amount
        );

        return account;
    }

    // 7. TRANSFER BY ID
    @Transactional
    public void transfer(
            Long fromId,
            Long toId,
            BigDecimal amount,
            String username,
            String role) {

        validateAmount(amount);

        if (fromId.equals(toId)) {
            throw new RuntimeException(
                    "Cannot transfer to the same account"
            );
        }

        Account fromAccount = getAccountForUser(
                fromId, username, role
        );

        Account toAccount = getAccount(toId);

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        fromAccount.setBalance(
                fromAccount.getBalance().subtract(amount)
        );

        toAccount.setBalance(
                toAccount.getBalance().add(amount)
        );

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        transactionService.saveTransaction(
                fromId, "TRANSFER_OUT", amount
        );

        transactionService.saveTransaction(
                toId, "TRANSFER_IN", amount
        );
    }

    // 8. TRANSFER BY ACCOUNT NUMBER
    @Transactional
    public void transferByAccountNumber(
            Long fromId,
            String toAccountNumber,
            BigDecimal amount,
            String username,
            String role) {

        validateAmount(amount);

        if (toAccountNumber == null || toAccountNumber.isBlank()) {
            throw new RuntimeException("Receiver account number is required");
        }

        Account fromAccount = getAccountForUser(
                fromId, username, role
        );

        Account toAccount = accountRepository
                .findByAccountNumber(toAccountNumber.trim())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Receiver account not found")
                );

        if (fromAccount.getId().equals(toAccount.getId())) {
            throw new RuntimeException(
                    "Cannot transfer to the same account"
            );
        }

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        fromAccount.setBalance(
                fromAccount.getBalance().subtract(amount)
        );

        toAccount.setBalance(
                toAccount.getBalance().add(amount)
        );

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        transactionService.saveTransaction(
                fromAccount.getId(), "TRANSFER_OUT", amount
        );

        transactionService.saveTransaction(
                toAccount.getId(), "TRANSFER_IN", amount
        );
    }

    // 9. VALIDATE AMOUNT
    private void validateAmount(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Amount must be greater than zero"
            );
        }
    }
}
