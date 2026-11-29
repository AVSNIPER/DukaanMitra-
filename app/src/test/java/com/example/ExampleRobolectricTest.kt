package com.example

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.example.ai.DukaanVoiceEngine
import com.example.ai.PendingConfirmation
import com.example.data.local.DukaanDatabase
import com.example.data.repository.DukaanRepository
import kotlinx.coroutines.test.runTest
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

  private lateinit var db: DukaanDatabase
  private lateinit var repository: DukaanRepository
  private lateinit var engine: DukaanVoiceEngine

  @Before
  fun setup() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    db = Room.inMemoryDatabaseBuilder(context, DukaanDatabase::class.java).allowMainThreadQueries().build()
    repository = DukaanRepository(db)
    engine = DukaanVoiceEngine(repository)
  }

  @After
  fun tearDown() {
    db.close()
  }

  @Test
  fun `read string from context`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val appName = context.getString(R.string.app_name)
    assertEquals("DukaanMitra", appName)
  }

  @Test
  fun `duplicate customer udhaar flow confirms and updates balance to 1200`() = runTest {
    repository.ensureSeeded()

    // Step 1: Ask to add ₹500 udhaar to Rahul Sharma (duplicate customer!)
    val step1 = engine.processUtterance("Rahul Sharma ko 500 rupaye ka udhaar diya.", isOffline = false)
    assertNotNull(step1.disambiguation)
    assertEquals(2, step1.disambiguation?.candidates?.size)
    assertTrue(step1.replyText.contains("Gandhi Road"))
    assertTrue(step1.replyText.contains("Station Road"))

    // Step 2: Disambiguate by locality
    val step2 = engine.processUtterance("Gandhi Road wale", isOffline = false)
    assertNotNull(step2.confirmation)
    assertTrue(step2.confirmation is PendingConfirmation.KhataTx)
    assertTrue(step2.replyText.contains("500"))

    // Step 3: Explicit confirmation -> saves to Room DB and verifies ₹700 + ₹500 = ₹1,200
    val step3 = engine.processUtterance("Haan save kar do", isOffline = false)
    assertTrue(step3.replyText.contains("1200"))
    val rahulGandhi = repository.getAllCustomers().first { it.name == "Rahul Sharma" && it.locality == "Gandhi Road" }
    assertEquals(1200.0, rahulGandhi.balance, 0.01)
  }

  @Test
  fun `check today sales returns live database total of 8500`() = runTest {
    repository.ensureSeeded()
    val resp = engine.processUtterance("Aaj kitni sale hui?", isOffline = false)
    assertEquals(8500.0, resp.richCard?.salesSummary?.totalAmount ?: 0.0, 0.01)
    assertTrue(resp.replyText.contains("8,500"))
  }

  @Test
  fun `check maggi stock returns 12 packets with low stock warning`() = runTest {
    repository.ensureSeeded()
    val resp = engine.processUtterance("Dukaan mein kitna Maggi stock bacha hai?", isOffline = false)
    assertEquals(12, resp.richCard?.productStock?.quantity)
    assertTrue(resp.isWarning)
    assertTrue(resp.replyText.contains("12 packets"))
  }

  @Test
  fun `noisy audio allows two retries then triggers manual text fallback`() {
    val r1 = engine.handleNoisyAudio()
    assertTrue(r1.replyText.contains("Maaf kijiye, thoda shor hai"))
    assertEquals(false, r1.requireManualTextFallback)

    val r2 = engine.handleNoisyAudio()
    assertEquals(false, r2.requireManualTextFallback)

    val r3 = engine.handleNoisyAudio()
    assertEquals(true, r3.requireManualTextFallback)
  }

  @Test
  fun `incorrect amount correction updates pending confirmation before save`() = runTest {
    repository.ensureSeeded()
    val step1 = engine.processUtterance("Meena Devi ko 5000 rupaye ka udhaar diya.", isOffline = false)
    assertNotNull(step1.confirmation)

    val step2 = engine.processUtterance("Nahi 5000 nahi 500 rupaye hai", isOffline = false)
    val confirm = step2.confirmation as? PendingConfirmation.KhataTx
    assertNotNull(confirm)
    assertEquals(500.0, confirm?.amount ?: 0.0, 0.01)

    val step3 = engine.processUtterance("Haan save kar do", isOffline = false)
    assertTrue(step3.replyText.contains("500"))
    val meena = repository.getAllCustomers().first { it.name == "Meena Devi" }
    assertEquals(1140.0, meena.balance, 0.01)
  }

  @Test
  fun `offline queue preserves pending operation and syncs without duplication`() = runTest {
    repository.ensureSeeded()
    val priya = repository.getAllCustomers().first { it.name == "Priya Verma" }
    val initialBal = priya.balance

    val queued =
      repository.recordKhataTransaction(
        customerId = priya.id,
        type = "PAYMENT",
        amount = 300.0,
        note = "Offline payment test",
        source = "VOICE",
        isOffline = true,
      )
    assertTrue(queued.queuedOffline)
    assertEquals(initialBal, repository.getCustomerById(priya.id)!!.balance, 0.01)

    // Sync once -> applies ₹300 payment
    val synced1 = repository.syncPendingOperations()
    assertEquals(1, synced1)
    assertEquals(initialBal - 300.0, repository.getCustomerById(priya.id)!!.balance, 0.01)

    // Sync again -> idempotent, zero duplicates
    val synced2 = repository.syncPendingOperations()
    assertEquals(0, synced2)
    assertEquals(initialBal - 300.0, repository.getCustomerById(priya.id)!!.balance, 0.01)
  }
}
