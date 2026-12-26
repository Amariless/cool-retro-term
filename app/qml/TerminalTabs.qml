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
import QtQuick.Layouts
import QtQml.Models

// Pesta\u00f1as: cada una es un TerminalContainer. La barra de pesta\u00f1as se dibuja
// dentro de la pantalla CRT (ver PreprocessedTerminal.qml), no aqu\u00ed.
Item {
    id: tabsRoot

    property int currentIndex: 0
    readonly property string currentTitle: tabsModel.get(currentIndex).title ?? "cool-retro-term"
    readonly property int count: tabsModel.count
    property size terminalSize: Qt.size(0, 0)

    function normalizeTitle(rawTitle) {
        if (rawTitle === undefined || rawTitle === null) {
            return ""
        }
        return String(rawTitle).trim()
    }

    function addTab() {
        tabsModel.append({ title: "" })
        currentIndex = tabsModel.count - 1
    }

    function moveTab(fromTab, toTab) {
        if (fromTab === toTab || fromTab < 0 || toTab < 0
                || fromTab >= tabsModel.count || toTab >= tabsModel.count) {
            return
        }
        tabsModel.move(fromTab, toTab, 1)
        // The tab in use stays in use, wherever the move leaves it.
        if (currentIndex === fromTab)
            currentIndex = toTab
        else if (fromTab < currentIndex && toTab >= currentIndex)
            currentIndex -= 1
        else if (fromTab > currentIndex && toTab <= currentIndex)
            currentIndex += 1
    }

    function closeTab(index) {
        if (tabsModel.count <= 1) {
            terminalWindow.close()
            return
        }

        tabsModel.remove(index)
        // Closing a tab placed before the one in use must not switch tabs.
        if (index < currentIndex)
            currentIndex -= 1
        else
            currentIndex = Math.min(currentIndex, tabsModel.count - 1)
    }

    ListModel {
        id: tabsModel
    }

    Component.onCompleted: addTab()

    StackLayout {
        id: stack
        anchors.fill: parent
        currentIndex: tabsRoot.currentIndex

        Repeater {
            model: tabsModel
            TerminalContainer {
                property bool shouldHaveFocus: terminalWindow.active && StackLayout.isCurrentItem
                isActive: StackLayout.isCurrentItem
                onShouldHaveFocusChanged: {
                    if (shouldHaveFocus) {
                        activate()
                    }
                }
                onTitleChanged: tabsModel.setProperty(index, "title", normalizeTitle(title))
                Layout.fillWidth: true
                Layout.fillHeight: true
                onSessionFinished: tabsRoot.closeTab(index)
                onTerminalSizeChanged: updateTerminalSize()

                tabModel: tabsModel
                tabCurrent: tabsRoot.currentIndex
                onTabSelected: function(tab) { tabsRoot.currentIndex = tab }
                onTabClosed: function(tab) { tabsRoot.closeTab(tab) }
                onTabMoved: function(fromTab, toTab) { tabsRoot.moveTab(fromTab, toTab) }
                onTabAdded: tabsRoot.addTab()

                function updateTerminalSize() {
                    // Every tab will have the same size so we can simply take the first one.
                    if (index == 0) {
                        tabsRoot.terminalSize = terminalSize
                    }
                }
            }
        }
    }
}
