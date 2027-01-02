package de.theclau.daymark.update

import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink

/**
 * One preview and the file it owns. It outlives the screen when the phone is turned, so a picture
 * is never deleted while it's being turned on.
 */
class Preview(
    private val updates: Updates,
) {
    sealed interface State {
        data object Loading : State

        data class Ready(
            val picture: Download.Done,
        ) : State

        /** The updater owns the file now. */
        data class TurningOn(
            val picture: Download.Done,
        ) : State

        data object On : State

        /** Null means that this isn't a wallpaper link. */
        data class Failed(
            val problem: Problem?,
        ) : State
    }

    var link: WallpaperLink? = null
        private set
    var state: State = State.Loading
        private set
    var onChange: (() -> Unit)? = null

    /** Tells a late answer for an earlier link apart. */
    private var turn = 0

    fun open(link: WallpaperLink?) {
        this.link = link
        load()
    }

    fun load() {
        val wanted = link

        drop()

        if (wanted == null) return become(State.Failed(null))

        val mine = turn

        become(State.Loading)
        updates.preview(wanted) {
            when {
                turn != mine -> (it as? Download.Done)?.file?.delete()
                it is Download.Done -> become(State.Ready(it))
                it is Download.Failed -> become(State.Failed(it.problem))
            }
        }
    }

    fun turnOn() {
        val wanted = link ?: return
        val picture = (state as? State.Ready)?.picture ?: return
        val mine = turn

        become(State.TurningOn(picture))
        updates.turnOn(wanted, picture) {
            if (turn == mine) become(if (it == null) State.On else State.Failed(it))
        }
    }

    fun close() {
        onChange = null
        drop()
    }

    private fun drop() {
        turn++
        (state as? State.Ready)?.picture?.file?.delete()
    }

    private fun become(next: State) {
        state = next
        onChange?.invoke()
    }
}
