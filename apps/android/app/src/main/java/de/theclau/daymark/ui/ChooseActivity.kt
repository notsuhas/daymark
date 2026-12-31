package de.theclau.daymark.ui

import android.app.Activity
import android.os.Bundle
import de.theclau.daymark.R

/** Changes the wallpaper while updates are on. */
class ChooseActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.choose)
        ChooseView(this)
    }
}
