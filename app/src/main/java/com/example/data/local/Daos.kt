package com.example.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import kotlinx.coroutines.flow.Flow

@Dao
interface CustomerDao {
  @Query("SELECT * FROM customers ORDER BY balance DESC, name ASC")
  fun observeAllCustomers(): Flow<List<CustomerEntity>>

  @Query("SELECT * FROM customers ORDER BY name ASC")
  suspend fun getAllCustomers(): List<CustomerEntity>

  @Query("SELECT * FROM customers WHERE id = :id LIMIT 1")
  suspend fun getCustomerById(id: Long): CustomerEntity?

  @Query("SELECT * FROM customers WHERE id = :id LIMIT 1")
  fun observeCustomerById(id: Long): Flow<CustomerEntity?>

  @Query("SELECT * FROM customers WHERE phone = :phone LIMIT 1")
  suspend fun findByPhone(phone: String): CustomerEntity?

  @Query(
    "SELECT * FROM customers WHERE LOWER(name) LIKE '%' || LOWER(:query) || '%' OR LOWER(locality) LIKE '%' || LOWER(:query) || '%' OR phone LIKE '%' || :query || '%' ORDER BY name ASC"
  )
  suspend fun searchCustomers(query: String): List<CustomerEntity>

  @Query("SELECT COUNT(*) FROM customers")
  suspend fun countCustomers(): Int

  @Query("SELECT COALESCE(SUM(balance), 0.0) FROM customers WHERE balance > 0")
  fun observeTotalUdhaar(): Flow<Double>

  @Insert(onConflict = OnConflictStrategy.ABORT)
  suspend fun insertCustomer(customer: CustomerEntity): Long

  @Update
  suspend fun updateCustomer(customer: CustomerEntity)

  @Query("UPDATE customers SET balance = :newBalance, updatedAt = :updatedAt WHERE id = :customerId")
  suspend fun updateBalance(customerId: Long, newBalance: Double, updatedAt: Long)

  @Query("DELETE FROM customers WHERE id = :customerId")
  suspend fun deleteCustomerById(customerId: Long)
}

@Dao
interface KhataTransactionDao {
  @Query("SELECT * FROM khata_transactions WHERE customerId = :customerId ORDER BY timestamp DESC")
  fun observeTransactionsForCustomer(customerId: Long): Flow<List<KhataTransactionEntity>>

  @Query("SELECT * FROM khata_transactions ORDER BY timestamp DESC LIMIT :limit")
  fun observeRecentTransactions(limit: Int = 30): Flow<List<KhataTransactionEntity>>

  @Query("SELECT * FROM khata_transactions WHERE operationUuid = :uuid LIMIT 1")
  suspend fun findByOperationUuid(uuid: String): KhataTransactionEntity?

  @Query(
    "SELECT COALESCE(SUM(amount), 0.0) FROM khata_transactions WHERE type = 'PAYMENT' AND timestamp >= :startOfDay"
  )
  fun observeTodayPayments(startOfDay: Long): Flow<Double>

  @Insert(onConflict = OnConflictStrategy.IGNORE)
  suspend fun insertTransaction(transaction: KhataTransactionEntity): Long

  @Query("DELETE FROM khata_transactions WHERE customerId = :customerId")
  suspend fun deleteTransactionsForCustomer(customerId: Long)
}

@Dao
interface ProductDao {
  @Query("SELECT * FROM products ORDER BY (quantity <= minThreshold) DESC, name ASC")
  fun observeAllProducts(): Flow<List<ProductEntity>>

  @Query("SELECT * FROM products ORDER BY name ASC")
  suspend fun getAllProducts(): List<ProductEntity>

  @Query("SELECT * FROM products WHERE id = :id LIMIT 1")
  suspend fun getProductById(id: Long): ProductEntity?

  @Query("SELECT * FROM products WHERE quantity <= minThreshold ORDER BY quantity ASC")
  fun observeLowStockProducts(): Flow<List<ProductEntity>>

  @Query("SELECT COUNT(*) FROM products")
  suspend fun countProducts(): Int

  @Insert(onConflict = OnConflictStrategy.ABORT)
  suspend fun insertProduct(product: ProductEntity): Long

  @Update
  suspend fun updateProduct(product: ProductEntity)

  @Query("UPDATE products SET quantity = :newQuantity, updatedAt = :updatedAt WHERE id = :productId")
  suspend fun updateQuantity(productId: Long, newQuantity: Int, updatedAt: Long)
}

@Dao
interface SaleDao {
  @Query("SELECT * FROM sales ORDER BY timestamp DESC")
  fun observeAllSales(): Flow<List<SaleEntity>>

  @Query("SELECT * FROM sales WHERE timestamp >= :startOfDay AND timestamp <= :endOfDay ORDER BY timestamp DESC")
  fun observeSalesInRange(startOfDay: Long, endOfDay: Long): Flow<List<SaleEntity>>

  @Query("SELECT * FROM sales WHERE timestamp >= :startOfDay AND timestamp <= :endOfDay ORDER BY timestamp DESC")
  suspend fun getSalesInRange(startOfDay: Long, endOfDay: Long): List<SaleEntity>

  @Query("SELECT COALESCE(SUM(amount), 0.0) FROM sales WHERE timestamp >= :startOfDay AND timestamp <= :endOfDay")
  suspend fun getTotalSalesInRange(startOfDay: Long, endOfDay: Long): Double

  @Query("SELECT * FROM sales WHERE operationUuid = :uuid LIMIT 1")
  suspend fun findByOperationUuid(uuid: String): SaleEntity?

  @Query("SELECT COUNT(*) FROM sales")
  suspend fun countSales(): Int

  @Insert(onConflict = OnConflictStrategy.IGNORE)
  suspend fun insertSale(sale: SaleEntity): Long
}

@Dao
interface PendingOperationDao {
  @Query("SELECT * FROM pending_operations WHERE status = 'PENDING' ORDER BY createdAt ASC")
  fun observePendingOperations(): Flow<List<PendingOperationEntity>>

  @Query("SELECT * FROM pending_operations WHERE status = 'PENDING' ORDER BY createdAt ASC")
  suspend fun getPendingOperations(): List<PendingOperationEntity>

  @Query("SELECT * FROM pending_operations WHERE operationUuid = :uuid LIMIT 1")
  suspend fun findByUuid(uuid: String): PendingOperationEntity?

  @Insert(onConflict = OnConflictStrategy.IGNORE)
  suspend fun insertOperation(op: PendingOperationEntity): Long

  @Query("UPDATE pending_operations SET status = :status, retryCount = :retryCount WHERE id = :id")
  suspend fun updateStatus(id: Long, status: String, retryCount: Int)

  @Query("DELETE FROM pending_operations WHERE id = :id")
  suspend fun deleteById(id: Long)
}
