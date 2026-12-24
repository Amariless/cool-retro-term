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
import QtQuick.Dialogs

import "sections.js" as Sections

// Configuration window. Every change is applied to the terminal at once, so the
// window itself is the preview. The sections and their controls come from sections.js.
ApplicationWindow {
    id: configWindow

    title: qsTr("Terminal configuration")
    width: 960
    height: 640
    minimumWidth: 700
    minimumHeight: 460

    readonly property var sections: Sections.SECTIONS
    property int sectionIndex: 0
    readonly property var section: sections[sectionIndex]
    property string notice: ""

    function resetSection() {
        var params = section.params
        for (var i = 0; i < params.length; i++)
            appSettings.setSetting(params[i].key, params[i].default)
    }

    function importFrom(url) {
        var text = fileIO.read(url)
        var result = appSettings.importCrtProfileString(text)
        if (!result.ok) {
            notice = result.error
        } else if (result.warnings.length > 0) {
            notice = qsTr("Imported, with %1 notes").arg(result.warnings.length)
        } else {
            notice = qsTr("Profile imported")
        }
    }

    function exportTo(url) {
        var name = decodeURIComponent(url.toString().split("/").pop()).replace(/\.json$/i, "")
        var written = fileIO.write(url, appSettings.exportCrtProfileString(name, ""))
        notice = written ? qsTr("Profile saved") : qsTr("The file could not be written")
    }

    RowLayout {
        anchors.fill: parent
        anchors.margins: 12
        spacing: 12

        // Sections. Delete an entry in sections.js to remove a page.
        ListView {
            id: sectionList
            Layout.preferredWidth: 180
            Layout.fillHeight: true
            clip: true
            model: configWindow.sections
            delegate: ItemDelegate {
                required property var modelData
                required property int index
                width: sectionList.width
                text: modelData.title
                highlighted: index === configWindow.sectionIndex
                onClicked: configWindow.sectionIndex = index
            }
        }

        ColumnLayout {
            Layout.fillWidth: true
            Layout.fillHeight: true
            spacing: 8

            Label {
                text: configWindow.section.title
                font.bold: true
                font.pointSize: 14
            }
            Label {
                text: configWindow.section.description
                wrapMode: Text.WordWrap
                opacity: 0.75
                Layout.fillWidth: true
            }

            VersionGallery {
                visible: configWindow.section.kind === "gallery"
                Layout.fillWidth: true
                Layout.fillHeight: true
            }

            ScrollView {
                visible: configWindow.section.kind !== "gallery"
                Layout.fillWidth: true
                Layout.fillHeight: true
                clip: true
                contentWidth: availableWidth

                ColumnLayout {
                    width: parent.width
                    spacing: 6

                    Repeater {
                        model: configWindow.section.params
                        delegate: ConfigParam {
                            required property var modelData
                            Layout.fillWidth: true
                            param: modelData
                        }
                    }
                }
            }

            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                Button {
                    visible: configWindow.section.kind !== "gallery"
                    text: qsTr("Reset section")
                    onClicked: configWindow.resetSection()
                }
                Label {
                    text: configWindow.notice
                    elide: Text.ElideRight
                    Layout.fillWidth: true
                }
                Button {
                    text: qsTr("Import profile…")
                    onClicked: openDialog.open()
                }
                Button {
                    text: qsTr("Export profile…")
                    onClicked: saveDialog.open()
                }
            }
        }
    }

    FileDialog {
        id: openDialog
        title: qsTr("Import a CRT profile")
        fileMode: FileDialog.OpenFile
        nameFilters: [qsTr("CRT profiles (*.json)")]
        onAccepted: configWindow.importFrom(selectedFile)
    }

    FileDialog {
        id: saveDialog
        title: qsTr("Export the current look")
        fileMode: FileDialog.SaveFile
        nameFilters: [qsTr("CRT profiles (*.json)")]
        defaultSuffix: "json"
        onAccepted: configWindow.exportTo(selectedFile)
    }
}
