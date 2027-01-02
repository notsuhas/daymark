package de.theclau.daymark.ui

import android.app.Activity
import android.content.ClipboardManager
import android.content.Intent
import android.view.View
import android.widget.TextView
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.ui.phone.PhoneView
import de.theclau.daymark.ui.phone.YearDots
import java.time.LocalDate

/** Gets a link, from the clipboard or by sending people to the site. Shared by two screens. */
class ChooseView(
    private val activity: Activity,
) {
    private val problem: TextView = activity.findViewById(R.id.choose_problem)

    init {
        activity.findViewById<PhoneView>(R.id.choose_phone).show(
            YearDots(activity, LocalDate.now()),
        )
        activity.findViewById<View>(R.id.header_settings).setOnClickListener { openSettings() }
        activity.findViewById<View>(R.id.choose_paste).setOnClickListener { paste() }
        activity.findViewById<View>(R.id.choose_make).setOnClickListener {
            activity.openSite(DaymarkApp.updates(activity).settings().server) {
                showProblem(R.string.choose_no_browser)
            }
        }
    }

    private fun openSettings() {
        activity.startActivity(Intent(activity, SettingsActivity::class.java))
    }

    private fun paste() {
        val clip = activity.getSystemService(ClipboardManager::class.java).primaryClip
        val text = clip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.text
        val link = text?.let { WallpaperLink.find(it.toString()) }

        if (link == null) {
            showProblem(
                if (text.isNullOrBlank()) R.string.choose_nothing else R.string.choose_wrong,
            )

            return
        }

        problem.visibility = View.GONE
        activity.startActivity(
            Intent(activity, PreviewActivity::class.java)
                .setAction(Intent.ACTION_SEND)
                .putExtra(Intent.EXTRA_TEXT, link.withKey),
        )
    }

    private fun showProblem(message: Int) {
        problem.setText(message)
        problem.visibility = View.VISIBLE
    }
}
