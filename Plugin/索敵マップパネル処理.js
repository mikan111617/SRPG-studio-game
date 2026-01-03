/*--------------------------------------------------------------------------

修正内容
20/06/13  描画の高速化
20/06/14  個別マーキングが消えないバグを修正
20/07/19  描画の高速化対応時にCurrentMap.getSearchState()の呼び出し処理を誤っていたバグを修正
20/09/02  待機型移動範囲と自軍攻撃範囲の表示変更.jsとの併用時にエラーが出る事があるバグを修正
22/04/28  エンコードをUTF8に変更

■対応バージョン
　SRPG Studio Version:1.258

--------------------------------------------------------------------------*/

(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------

    UnitRangePanel._TemporaryInvisibleUnitList = [];

    var alias1 = UnitRangePanel.drawRangePanel;
    UnitRangePanel.drawRangePanel = function () {
        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
        }

        alias1.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };


    var alias2 = UnitRangePanel._setRangeData;
    UnitRangePanel._setRangeData = function () {
        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
        }

        alias2.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };

    var alias3 = UnitRangePanel._setRepeatRangeData;
    UnitRangePanel._setRepeatRangeData = function () {

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
        }

        alias3.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };

    //見えないユニットはマーキングしない

    MarkingPanel._TemporaryInvisibleUnitList = [];

    var alias4 = MarkingPanel.updateMarkingPanel;
    MarkingPanel.updateMarkingPanel = function () {

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
			CurrentMap.calcurateDrawAreaArray();
        }

        alias4.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };

if( typeof WrapMarkingPanel !== 'undefined' ) {
	var alias4b = WrapMarkingPanel.updateMarkingPanel;
	WrapMarkingPanel.updateMarkingPanel= function() {
        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);

			if( !MapLayer.getMarkingPanel()._markingPanel.isMarkingEnabled() ) {
				CurrentMap.calcurateDrawAreaArray();
			}
        }

        alias4b.call(this);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
		}
	}
}

    var alias5 = MarkingPanel.updateMarkingPanelFromUnit;
    MarkingPanel.updateMarkingPanelFromUnit = function (unit) {
        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
			CurrentMap.calcurateDrawAreaArray();
        }

        alias5.call(this, unit);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }
    };

if( typeof WrapMarkingPanel !== 'undefined' ) {
	var alias5b = WrapMarkingPanel.updateMarkingPanelFromUnit;
	WrapMarkingPanel.updateMarkingPanelFromUnit= function(unit) {
        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			if( !MapLayer.getMarkingPanel()._markingPanel.isMarkingEnabled() ) {
	            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
				CurrentMap.calcurateDrawAreaArray();
			}
        }

        alias5b.call(this, unit);

        if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			if( !MapLayer.getMarkingPanel()._markingPanel.isMarkingEnabled() ) {
	            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
			}
        }
	}
}

    var alias6 = MapParts.UnitInfo.drawMapParts;
    MapParts.UnitInfo.drawMapParts = function () {
        var unit = this.getMapPartsTarget();
        var x;
        var y;
        var index;

        unit = this.getMapPartsTarget();
        if (unit === null) {
            return;
        }

        x = unit.getMapX();
        y = unit.getMapY();

        index = CurrentMap.getIndex(x, y);

        if (CurrentMap.isVisible(index, VisibleType)) {
            alias6.call(this);
        }
    };

    var alias7 = MapParts.Terrain.drawMapParts;
    MapParts.Terrain.drawMapParts = function () {
        var x = this.getMapPartsX();
        var y = this.getMapPartsY();
        var index = CurrentMap.getIndex(x, y);
        if (CurrentMap.isVisible(index, VisibleType) || isCheckableOutSightTerrain) {
            alias7.call(this);
        }
    };
})();