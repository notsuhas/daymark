package de.theclau.daymark.download

/** Why there is no new wallpaper. Names are saved on the phone, so don't rename them. */
enum class Problem {
    OFFLINE,
    UNREACHABLE,
    SERVER,
    LINK_REFUSED,
    LINK_GONE,
    BAD_PICTURE,
    NOT_ALLOWED,
    NOT_SET,
    STORAGE,
    ;

    /** Trying again soon can't help with these. They need a person. */
    val isLasting: Boolean
        get() = this == LINK_REFUSED || this == LINK_GONE || this == NOT_ALLOWED
}
