/*******************************************************************************
* Copyright (c) 2013-2021 "Filippo Scognamiglio"
* https://github.com/Swordfish90/cool-retro-term
*
* This file is part of cool-retro-term.
*
* cool-retro-term is free software: you can redistribute it and/or modify
* it under the terms of the GNU General Public License as published by
* the Free Software Foundation, either version 3 of the License, or
* (at your option) any later version.
*
* This program is distributed in the hope that it will be useful,
* but WITHOUT ANY WARRANTY; without even the implied warranty of
* MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
* GNU General Public License for more details.
*
* You should have received a copy of the GNU General Public License
* along with this program.  If not, see <http://www.gnu.org/licenses/>.
*******************************************************************************/

import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

import "versions.js" as Versions

// Gallery of themes: one click applies a theme. Each theme keeps the changes made to it
// while it is in use. Built-in themes can be applied and duplicated; the user's own
// themes can also be renamed and deleted. "Reset theme" drops the changes of the selected theme.
ColumnLayout {
    id: gallery

    property var versions: []
    property string selectedId: ""
    // The theme in use, marked on its card.
    property string activeId: ""
    property string notice: ""
    readonly property var selected: Versions.findVersion(versions, selectedId)

    spacing: 8

    Component.onCompleted: reload()
    // Changes made in other pages of the window show up when the gallery is shown again.
    onVisibleChanged: if (visible) reload()

    function reload() {
        appSettings.captureThemeOverride()
        versions = Versions.allVersions(appSettings.loadUserVersions())
        activeId = appSettings.currentThemeId
        if (selectedId === "" || !Versions.findVersion(versions, selectedId))
            selectedId = activeId
    }

    function applyTheme(theme) {
        var result = appSettings.applyTheme(theme.id, theme.document)
        selectedId = theme.id
        reload()
        notice = result.ok ? qsTr("Applied: %1").arg(Versions.displayName(theme)) : result.error
    }

    function storeUserTheme(theme) {
        var list = appSettings.loadUserVersions()
        list.push(theme)
        appSettings.saveUserVersions(list)
    }

    function saveCurrentAs(name) {
        var theme = Versions.makeUserVersion(name, "",
                                             appSettings.currentLookDocument(name, ""), versions)
        storeUserTheme(theme)
        // The look that was on screen is now this theme, with no changes of its own.
        appSettings.adoptCurrentLook(theme.id)
        selectedId = theme.id
        reload()
        notice = qsTr("Saved as %1").arg(Versions.displayName(theme))
    }

    function duplicateSelected() {
        if (!selected)
            return
        // The copy starts from the look the theme has now, changes included.
        var look = appSettings.themeDocument(selectedId, selected.document)
        var copy = Versions.duplicateVersion(versions, selectedId, look)
        if (!copy)
            return
        storeUserTheme(copy)
        selectedId = copy.id
        reload()
        notice = qsTr("Duplicated as %1").arg(Versions.displayName(copy))
    }

    function renameSelected(name) {
        if (!selected || selected.builtin)
            return
        var list = Versions.renameUserVersion(appSettings.loadUserVersions(), selectedId, name)
        appSettings.saveUserVersions(list)
        reload()
        notice = qsTr("Renamed")
    }

    function deleteSelected() {
        if (!selected || selected.builtin)
            return
        var removed = Versions.displayName(selected)
        appSettings.saveUserVersions(
            Versions.removeUserVersion(appSettings.loadUserVersions(), selectedId))
        appSettings.forgetTheme(selectedId)
        selectedId = ""
        reload()
        notice = qsTr("Deleted %1").arg(removed)
    }

    function resetSelected() {
        if (!selected)
            return
        var result = appSettings.resetTheme(selectedId, selected.document)
        reload()
        notice = result.ok ? qsTr("Reset: %1").arg(Versions.displayName(selected)) : result.error
    }

    Label {
        text: qsTr("Click a theme to apply it. Each theme keeps the changes you make while it is in use.")
        wrapMode: Text.WordWrap
        opacity: 0.75
        Layout.fillWidth: true
    }

    GridView {
        id: grid
        Layout.fillWidth: true
        Layout.fillHeight: true
        clip: true
        // As many columns as fit, each at least 200 px wide.
        cellWidth: Math.floor(width / Math.max(1, Math.floor(width / 200)))
        // Height from the content: the 4:3 screen, the name under it and the margins.
        cellHeight: Math.round((cellWidth - 28) * 0.75) + 56
        model: gallery.versions

        delegate: Item {
            id: card
            required property var modelData
            width: grid.cellWidth
            height: grid.cellHeight

            readonly property var p: modelData.document.parameters
            readonly property bool isSelected: modelData.id === gallery.selectedId

            Rectangle {
                anchors.fill: parent
                anchors.margins: 6
                radius: 6
                color: "transparent"
                border.width: card.isSelected ? 2 : 1
                border.color: card.isSelected ? "#3daee9" : "#80808080"

                // Miniature of the screen: background, frame, text and lines.
                Rectangle {
                    id: screen
                    x: 8
                    y: 8
                    width: parent.width - 16
                    height: Math.round(width * 3 / 4)
                    radius: 4
                    color: card.p.background
                    border.color: card.p.frame
                    border.width: Math.max(1, card.p.frameSize * 8)

                    Text {
                        x: 8
                        y: 8
                        text: "$ ls -la"
                        color: card.p.text
                        font.family: "monospace"
                        font.pixelSize: 12
                    }

                    Column {
                        anchors.fill: parent
                        anchors.margins: 4
                        spacing: 0
                        visible: card.p.lines.type !== "none"
                        Repeater {
                            model: card.p.lines.type === "none" ? 0 : 12
                            Rectangle {
                                width: parent.width
                                height: 2
                                color: "black"
                                opacity: Math.min(1, card.p.lines.intensity * 0.5)
                            }
                        }
                    }
                }

                Label {
                    anchors.top: screen.bottom
                    anchors.topMargin: 6
                    anchors.left: screen.left
                    anchors.right: screen.right
                    text: Versions.displayName(card.modelData)
                    font.bold: true
                    elide: Text.ElideRight
                }

                // Real picture of a built-in theme, when its thumbnail is available.
                Image {
                    anchors.fill: screen
                    source: card.modelData.builtin ? "thumbnails/" + card.modelData.id + ".jpg" : ""
                    fillMode: Image.PreserveAspectFit
                    asynchronous: true
                    visible: status === Image.Ready
                }

                // Marks: the theme in use, and a theme with changes of its own.
                Column {
                    anchors.top: screen.top
                    anchors.right: screen.right
                    anchors.topMargin: 4
                    anchors.rightMargin: 4
                    spacing: 3

                    Rectangle {
                        visible: card.modelData.id === gallery.activeId
                        width: inUse.implicitWidth + 8
                        height: inUse.implicitHeight + 2
                        radius: 3
                        color: "#3daee9"
                        Text {
                            id: inUse
                            anchors.centerIn: parent
                            text: qsTr("In use")
                            color: "white"
                            font.pixelSize: 11
                        }
                    }
                    Rectangle {
                        visible: appSettings.themeOverrides[card.modelData.id] !== undefined
                        width: changed.implicitWidth + 8
                        height: changed.implicitHeight + 2
                        radius: 3
                        color: "#80808080"
                        Text {
                            id: changed
                            anchors.centerIn: parent
                            text: qsTr("Changed")
                            color: "white"
                            font.pixelSize: 11
                        }
                    }
                }

                MouseArea {
                    anchors.fill: parent
                    cursorShape: Qt.PointingHandCursor
                    onClicked: gallery.applyTheme(card.modelData)
                }
            }
        }
    }

    Flow {
        Layout.fillWidth: true
        spacing: 8

        Button {
            text: qsTr("Save as…")
            onClicked: {
                nameDialog.mode = "save"
                nameDialog.open()
            }
        }
        Button {
            text: qsTr("Duplicate")
            enabled: gallery.selected !== null
            onClicked: gallery.duplicateSelected()
        }
        Button {
            text: qsTr("Rename…")
            enabled: gallery.selected !== null && !gallery.selected.builtin
            onClicked: {
                nameDialog.mode = "rename"
                nameDialog.open()
            }
        }
        Button {
            text: qsTr("Delete")
            enabled: gallery.selected !== null && !gallery.selected.builtin
            onClicked: confirmDialog.open()
        }
        Button {
            text: qsTr("Reset theme")
            enabled: gallery.selected !== null
            onClicked: gallery.resetSelected()
        }
    }

    Label {
        text: gallery.notice
        elide: Text.ElideRight
        Layout.fillWidth: true
        opacity: 0.75
    }

    Dialog {
        id: nameDialog
        property string mode: "save"
        parent: Overlay.overlay
        anchors.centerIn: parent
        modal: true
        title: mode === "save" ? qsTr("Save the current look as a theme") : qsTr("Rename theme")
        standardButtons: Dialog.Ok | Dialog.Cancel

        onOpened: {
            nameField.text = (mode === "save" || !gallery.selected) ? "" : gallery.selected.name
            nameField.forceActiveFocus()
        }
        onAccepted: {
            if (mode === "save")
                gallery.saveCurrentAs(nameField.text)
            else
                gallery.renameSelected(nameField.text)
        }

        TextField {
            id: nameField
            implicitWidth: 300
            placeholderText: qsTr("Name")
            maximumLength: Versions.MAX_NAME_LENGTH
            // Enter confirms the name, as it does in other dialogs.
            onAccepted: nameDialog.accept()
        }
    }

    Dialog {
        id: confirmDialog
        parent: Overlay.overlay
        anchors.centerIn: parent
        modal: true
        title: qsTr("Delete theme")
        standardButtons: Dialog.Yes | Dialog.No
        onAccepted: gallery.deleteSelected()

        Label {
            text: qsTr("Delete \"%1\"? This cannot be undone.").arg(gallery.selected ? Versions.displayName(gallery.selected) : "")
            wrapMode: Text.WordWrap
            width: 300
        }
    }
}
