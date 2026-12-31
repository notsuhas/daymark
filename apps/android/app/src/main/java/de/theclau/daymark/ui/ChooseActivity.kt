package de.theclau.daymark.ui

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.View
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R

/** Changes the wallpaper or where it shows while updates are on. */
class ChooseActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.choose)
        ChooseView(this)

        val link = DaymarkApp.updates(this).current()?.link ?: return

        findViewById<View>(R.id.choose_place).apply {
            visibility = View.VISIBLE
            setOnClickListener {
                startActivity(
                    Intent(this@ChooseActivity, PreviewActivity::class.java)
                        .setAction(Intent.ACTION_SEND)
                        .putExtra(Intent.EXTRA_TEXT, link.url),
                )
            }
        }
    }
}
