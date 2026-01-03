/*--------------------------------------------------------------------------

修正内容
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

    PosChecker.getNearbyPosInternal = function (xStart, yStart, cls) {
        var i, count, index, x, y, value, indexArray, simulator, movePoint;
        var curValue = AIValue.MAX_MOVE;
        var curIndex = -1;
        var unit = PosChecker.getUnitFromPos(xStart, yStart);
        var type = unit.getUnitType();

        // simulatorを維持するため、IndexArray.getBestIndexArrayを呼び出さない
        simulator = root.getCurrentSession().createMapSimulator();
        simulator.startSimulationRange(xStart, yStart, 1, 7);
        indexArray = simulator.getSimulationIndexArray();

        count = indexArray.length;
        for (i = 0; i < count; i++) {
            index = indexArray[i];
            x = CurrentMap.getX(index);
            y = CurrentMap.getY(index);

            movePoint = PosChecker.getClassMovePoint(x, y, cls);
            if (movePoint === 0) {
                // 移動できない場所を移動対象にできない
                continue;
            }

            //追加部分：見えない部分は対象にできない
            if (!CurrentMap.isVisible(index, type)) {
                continue;
            }

            if (PosChecker.getUnitFromPos(x, y) === null) {
                value = simulator.getSimulationMovePoint(index);
                if (value < curValue) {
                    curValue = value;
                    curIndex = index;
                }
            }
        }

        if (curIndex !== -1) {
            x = CurrentMap.getX(curIndex);
            y = CurrentMap.getY(curIndex);
            return createPos(x, y);
        }

        return null;
    };

    //瞬間移動関連
    var alias2 = TeleportationItemSelection._isPosEnabled;
    TeleportationItemSelection._isPosEnabled = function (x, y, cls) {
        var result = alias2.call(this, x, y, cls);
        var index = CurrentMap.getIndex(x, y);

        if (!result) {
            return result;
        }

        //見えるならば、true
        if (CurrentMap.isVisible(index, VisibleType)) {
            return true;
        }

        return false;
    };

	PosChecker.getClassMovePoint= function(x, y, cls) {
		var terrain, movePoint;

		if (!CurrentMap.isMapInside(x, y)) {
			return 0;
		}
		
		// 指定位置に関連する「地形効果」を取得
		terrain = this.getTerrainFromPos(x, y);
		
		// 地形に移動するために必要な「消費移動力」を取得
		movePoint = terrain.getMovePointFromMoveTypeId(cls.getClassType().getMoveTypeId());
	
		return movePoint;
	};

})();