package com.example.data.local

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
  tableName = "customers",
  indices = [Index(value = ["phone"], unique = true), Index(value = ["name"])],
)
data class CustomerEntity(
  @PrimaryKey(autoGenerate = true) val id: Long = 0,
  val customerCode: String,
  val name: String,
  val locality: String,
  val phone: String,
  val balance: Double = 0.0,
  val createdAt: Long = System.currentTimeMillis(),
  val updatedAt: Long = System.currentTimeMillis(),
)

@Entity(
  tableName = "khata_transactions",
  foreignKeys =
    [
      ForeignKey(
        entity = CustomerEntity::class,
        parentColumns = ["id"],
        childColumns = ["customerId"],
        onDelete = ForeignKey.CASCADE,
      )
    ],
  indices = [Index(value = ["customerId"]), Index(value = ["operationUuid"], unique = true)],
)
data class KhataTransactionEntity(
  @PrimaryKey(autoGenerate = true) val id: Long = 0,
  val operationUuid: String,
  val customerId: Long,
  val type: String, // "UDHAAR" or "PAYMENT"
  val amount: Double,
  val note: String,
  val source: String, // "VOICE", "CALL", "MANUAL"
  val confirmationStatus: String, // "CONFIRMED"
  val balanceAfter: Double,
  val timestamp: Long = System.currentTimeMillis(),
)

@Entity(tableName = "products", indices = [Index(value = ["skuCode"], unique = true)])
data class ProductEntity(
  @PrimaryKey(autoGenerate = true) val id: Long = 0,
  val skuCode: String,
  val name: String,
  val hindiAliases: String,
  val category: String,
  val quantity: Int,
  val unit: String,
  val minThreshold: Int,
  val pricePerUnit: Double,
  val updatedAt: Long = System.currentTimeMillis(),
)

@Entity(
  tableName = "sales",
  indices = [Index(value = ["operationUuid"], unique = true), Index(value = ["timestamp"])],
)
data class SaleEntity(
  @PrimaryKey(autoGenerate = true) val id: Long = 0,
  val operationUuid: String,
  val amount: Double,
  val paymentMode: String, // "CASH", "UPI", "UDHAAR"
  val customerName: String,
  val itemsSummary: String,
  val source: String, // "VOICE", "CALL", "MANUAL"
  val confirmationStatus: String, // "CONFIRMED"
  val timestamp: Long = System.currentTimeMillis(),
)

@Entity(
  tableName = "pending_operations",
  indices = [Index(value = ["operationUuid"], unique = true)],
)
data class PendingOperationEntity(
  @PrimaryKey(autoGenerate = true) val id: Long = 0,
  val operationUuid: String,
  val operationType: String, // "ADD_UDHAAR", "RECORD_PAYMENT", "UPDATE_STOCK", "ADD_SALE"
  val payloadJson: String,
  val summary: String,
  val createdAt: Long = System.currentTimeMillis(),
  val retryCount: Int = 0,
  val status: String = "PENDING", // "PENDING", "SYNCED", "FAILED"
)
