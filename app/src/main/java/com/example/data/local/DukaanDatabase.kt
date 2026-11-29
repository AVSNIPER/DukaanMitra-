package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import java.util.Calendar
import java.util.UUID

@Database(
  entities =
    [
      CustomerEntity::class,
      KhataTransactionEntity::class,
      ProductEntity::class,
      SaleEntity::class,
      PendingOperationEntity::class,
    ],
  version = 1,
  exportSchema = false,
)
abstract class DukaanDatabase : RoomDatabase() {
  abstract fun customerDao(): CustomerDao
  abstract fun khataTransactionDao(): KhataTransactionDao
  abstract fun productDao(): ProductDao
  abstract fun saleDao(): SaleDao
  abstract fun pendingOperationDao(): PendingOperationDao

  companion object {
    @Volatile private var INSTANCE: DukaanDatabase? = null

    fun getInstance(context: Context): DukaanDatabase {
      return INSTANCE
        ?: synchronized(this) {
          val instance =
            Room.databaseBuilder(
                context.applicationContext,
                DukaanDatabase::class.java,
                "dukaan_mitra.db",
              )
              .fallbackToDestructiveMigration(dropAllTables = true)
              .build()
          INSTANCE = instance
          instance
        }
    }
  }
}

object DatabaseSeeder {
  suspend fun seedIfEmpty(db: DukaanDatabase) {
    val customerDao = db.customerDao()
    val txDao = db.khataTransactionDao()
    val productDao = db.productDao()
    val saleDao = db.saleDao()

    val now = System.currentTimeMillis()
    val dayMs = 24L * 60L * 60L * 1000L

    if (customerDao.countCustomers() == 0) {
      // Seed realistic Indian kirana customers including duplicate names (Rahul Sharma x2, Suresh Gupta x2)
      // Rahul Sharma (Gandhi Road) starts at ₹700 so adding ₹500 udhaar brings balance to exact ₹1,200!
      val rahulGandhiId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-101",
            name = "Rahul Sharma",
            locality = "Gandhi Road",
            phone = "9876543210",
            balance = 700.0,
            createdAt = now - 20 * dayMs,
            updatedAt = now - 2 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-rahul-g-1",
          customerId = rahulGandhiId,
          type = "UDHAAR",
          amount = 900.0,
          note = "Aata 5kg, Mustard Oil, Dal",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 900.0,
          timestamp = now - 5 * dayMs,
        )
      )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-rahul-g-2",
          customerId = rahulGandhiId,
          type = "PAYMENT",
          amount = 200.0,
          note = "Cash jama",
          source = "MANUAL",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 700.0,
          timestamp = now - 2 * dayMs,
        )
      )

      val rahulStationId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-102",
            name = "Rahul Sharma",
            locality = "Station Road",
            phone = "9823456781",
            balance = 350.0,
            createdAt = now - 18 * dayMs,
            updatedAt = now - 3 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-rahul-s-1",
          customerId = rahulStationId,
          type = "UDHAAR",
          amount = 350.0,
          note = "Tea, Sugar, Biscuits",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 350.0,
          timestamp = now - 3 * dayMs,
        )
      )

      val priyaId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-103",
            name = "Priya Verma",
            locality = "Shastri Nagar",
            phone = "9811223344",
            balance = 1450.0,
            createdAt = now - 25 * dayMs,
            updatedAt = now - 1 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-priya-1",
          customerId = priyaId,
          type = "UDHAAR",
          amount = 1450.0,
          note = "Monthly kirana rashan",
          source = "MANUAL",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 1450.0,
          timestamp = now - 1 * dayMs,
        )
      )

      val sureshMainId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-104",
            name = "Suresh Gupta",
            locality = "Main Bazaar",
            phone = "9765432109",
            balance = 920.0,
            createdAt = now - 15 * dayMs,
            updatedAt = now - 2 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-suresh-m-1",
          customerId = sureshMainId,
          type = "UDHAAR",
          amount = 920.0,
          note = "Refined oil, Rice, Soap",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 920.0,
          timestamp = now - 2 * dayMs,
        )
      )

      val sureshCivilId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-105",
            name = "Suresh Gupta",
            locality = "Civil Lines",
            phone = "9711002233",
            balance = 0.0,
            createdAt = now - 14 * dayMs,
            updatedAt = now - 1 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-suresh-c-1",
          customerId = sureshCivilId,
          type = "UDHAAR",
          amount = 400.0,
          note = "Milk, Bread, Butter",
          source = "MANUAL",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 400.0,
          timestamp = now - 4 * dayMs,
        )
      )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-suresh-c-2",
          customerId = sureshCivilId,
          type = "PAYMENT",
          amount = 400.0,
          note = "UPI full payment",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 0.0,
          timestamp = now - 1 * dayMs,
        )
      )

      val meenaId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-106",
            name = "Meena Devi",
            locality = "Patel Chowk",
            phone = "9934567890",
            balance = 640.0,
            createdAt = now - 12 * dayMs,
            updatedAt = now - 1 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-meena-1",
          customerId = meenaId,
          type = "UDHAAR",
          amount = 640.0,
          note = "Toor Dal, Surf Excel, Salt",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 640.0,
          timestamp = now - 1 * dayMs,
        )
      )

      val anilId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-107",
            name = "Anil Yadav",
            locality = "Subhash Nagar",
            phone = "9898765432",
            balance = 2100.0,
            createdAt = now - 30 * dayMs,
            updatedAt = now - 3 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-anil-1",
          customerId = anilId,
          type = "UDHAAR",
          amount = 2100.0,
          note = "Family rashan bulk order",
          source = "MANUAL",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 2100.0,
          timestamp = now - 3 * dayMs,
        )
      )

      val rameshId =
        customerDao.insertCustomer(
          CustomerEntity(
            customerCode = "CUST-108",
            name = "Ramesh Tiwari",
            locality = "Nehru Colony",
            phone = "9654321098",
            balance = 480.0,
            createdAt = now - 10 * dayMs,
            updatedAt = now - 1 * dayMs,
          )
        )
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "seed-tx-ramesh-1",
          customerId = rameshId,
          type = "UDHAAR",
          amount = 480.0,
          note = "Maggi, Parle-G, Tea",
          source = "VOICE",
          confirmationStatus = "CONFIRMED",
          balanceAfter = 480.0,
          timestamp = now - 1 * dayMs,
        )
      )
    }

    if (productDao.countProducts() == 0) {
      val products =
        listOf(
          // Maggi has 12 packets with minThreshold 15 -> triggers low-stock warning!
          ProductEntity(
            skuCode = "SKU-001",
            name = "Maggi Masala Noodles (70g)",
            hindiAliases = "maggi,maggie,magi,noodles,मैगी",
            category = "Snacks & Noodles",
            quantity = 12,
            unit = "packets",
            minThreshold = 15,
            pricePerUnit = 14.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-002",
            name = "Tata Salt (1 kg)",
            hindiAliases = "tata salt,namak,salt,नमक,टाटा नमक",
            category = "Staples",
            quantity = 28,
            unit = "packets",
            minThreshold = 10,
            pricePerUnit = 28.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-003",
            name = "Aashirvaad Atta (5 kg)",
            hindiAliases = "aashirvaad,atta,aata,flour,आटा,आशीर्वाद",
            category = "Staples",
            quantity = 6,
            unit = "bags",
            minThreshold = 8,
            pricePerUnit = 245.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-004",
            name = "Fortune Mustard Oil (1L)",
            hindiAliases = "fortune,mustard oil,sarso tel,tel,oil,तेल,सरसों तेल",
            category = "Cooking Oil",
            quantity = 18,
            unit = "bottles",
            minThreshold = 8,
            pricePerUnit = 165.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-005",
            name = "Parle-G Gold Biscuits",
            hindiAliases = "parle,parle-g,parleg,biscuit,बिस्कुट,पारले जी",
            category = "Biscuits & Tea",
            quantity = 42,
            unit = "packets",
            minThreshold = 15,
            pricePerUnit = 10.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-006",
            name = "Amul Taaza Milk (500ml)",
            hindiAliases = "amul,milk,doodh,dudh,दूध,अमूल",
            category = "Dairy",
            quantity = 5,
            unit = "packets",
            minThreshold = 10,
            pricePerUnit = 27.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-007",
            name = "Brooke Bond Red Label Tea (250g)",
            hindiAliases = "red label,chai,chai patti,tea,चाय,चाय पत्ती",
            category = "Biscuits & Tea",
            quantity = 14,
            unit = "packets",
            minThreshold = 6,
            pricePerUnit = 140.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-008",
            name = "Surf Excel Quick Wash (500g)",
            hindiAliases = "surf,surf excel,detergent,washing powder,सर्फ",
            category = "Household",
            quantity = 9,
            unit = "packets",
            minThreshold = 6,
            pricePerUnit = 72.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-009",
            name = "Toor Dal / Arhar (1 kg)",
            hindiAliases = "toor dal,arhar,dal,दाल,अरहर दाल",
            category = "Staples",
            quantity = 16,
            unit = "kg",
            minThreshold = 10,
            pricePerUnit = 155.0,
            updatedAt = now,
          ),
          ProductEntity(
            skuCode = "SKU-010",
            name = "Colgate Strong Teeth (100g)",
            hindiAliases = "colgate,toothpaste,manjan,paste,कोलगेट",
            category = "Personal Care",
            quantity = 4,
            unit = "tubes",
            minThreshold = 8,
            pricePerUnit = 65.0,
            updatedAt = now,
          ),
        )
      products.forEach { productDao.insertProduct(it) }
    }

    if (saleDao.countSales() == 0) {
      val cal = Calendar.getInstance()
      cal.set(Calendar.HOUR_OF_DAY, 9)
      cal.set(Calendar.MINUTE, 15)
      cal.set(Calendar.SECOND, 0)
      cal.set(Calendar.MILLISECOND, 0)
      val todayBase = cal.timeInMillis

      // Today's sales sum to EXACTLY ₹8,500 (₹5,200 Cash + ₹3,300 UPI)
      val todaySales =
        listOf(
          SaleEntity(
            operationUuid = "seed-sale-today-1",
            amount = 1450.0,
            paymentMode = "CASH",
            customerName = "Walk-in Customer",
            itemsSummary = "Aashirvaad Atta 5kg, Toor Dal 2kg, Tata Salt",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = todayBase,
          ),
          SaleEntity(
            operationUuid = "seed-sale-today-2",
            amount = 1850.0,
            paymentMode = "UPI",
            customerName = "Sunita Joshi",
            itemsSummary = "Fortune Oil 2L, Red Label Tea, Surf Excel",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = todayBase + 45 * 60_000L,
          ),
          SaleEntity(
            operationUuid = "seed-sale-today-3",
            amount = 980.0,
            paymentMode = "CASH",
            customerName = "Walk-in Customer",
            itemsSummary = "Amul Milk x4, Parle-G x6, Maggi x8",
            source = "VOICE",
            confirmationStatus = "CONFIRMED",
            timestamp = todayBase + 95 * 60_000L,
          ),
          SaleEntity(
            operationUuid = "seed-sale-today-4",
            amount = 1450.0,
            paymentMode = "UPI",
            customerName = "Vikram Mehta",
            itemsSummary = "Monthly Groceries, Colgate, Detergent",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = todayBase + 160 * 60_000L,
          ),
          SaleEntity(
            operationUuid = "seed-sale-today-5",
            amount = 2770.0,
            paymentMode = "CASH",
            customerName = "Counter Morning-Afternoon Batch",
            itemsSummary = "Daily counter groceries (10 bills)",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = todayBase + 220 * 60_000L,
          ),
        )
      todaySales.forEach { saleDao.insertSale(it) }

      // Past 6 days realistic kirana sales for 7-day bar chart
      val pastDaysTotals = listOf(9600.0, 8100.0, 10400.0, 6800.0, 9150.0, 7200.0)
      pastDaysTotals.forEachIndexed { idx, total ->
        val daysAgo = idx + 1
        val dayTimestamp = todayBase - daysAgo * dayMs + 3 * 60 * 60_000L
        val cashPart = (total * 0.6).toInt().toDouble()
        val upiPart = total - cashPart
        saleDao.insertSale(
          SaleEntity(
            operationUuid = "seed-sale-past-$daysAgo-cash-${UUID.randomUUID()}",
            amount = cashPart,
            paymentMode = "CASH",
            customerName = "Counter Cash Summary",
            itemsSummary = "Daily cash counter sales",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = dayTimestamp,
          )
        )
        saleDao.insertSale(
          SaleEntity(
            operationUuid = "seed-sale-past-$daysAgo-upi-${UUID.randomUUID()}",
            amount = upiPart,
            paymentMode = "UPI",
            customerName = "Counter UPI Summary",
            itemsSummary = "Daily UPI QR collections",
            source = "MANUAL",
            confirmationStatus = "CONFIRMED",
            timestamp = dayTimestamp + 60_000L,
          )
        )
      }
    }
  }
}
