/*--------------------------------------------------------------------------

修正内容
20/06/10  索敵マップ以外では視界外チェックを無効にした
21/01/06  EnterResult.NOTENTERをEnterResult.NOENTER（Tが抜けている）と誤記したため処理負荷が増加していたバグを修正
21/10/04  若干高速化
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

    var alias1 = EnemyTurn._completeTurnMemberData;
    EnemyTurn._completeTurnMemberData = function () {
        var state = CurrentMap.getSearchState();
        var type = root.getCurrentSession().getTurnType();

        if (state !== SearchStateType.NOTSEARCH) {
            if (type === TurnType.ENEMY) {
                CurrentMap.updateData(UnSeenMapType.ENEMYMAP);
				CurrentMap.makeTotalMap();
            }
            if (type === TurnType.ALLY) {
                CurrentMap.updateData(UnSeenMapType.ALLYMAP);
				CurrentMap.makeTotalMap();
            }

            CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
            CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
            CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
        }
        alias1.call(this);
    };

    EnemyTurn._TemporaryInvisibleUnitList = [];

    var alias2 = EnemyTurn._startAutoAction;
    EnemyTurn._startAutoAction = function () {
        var result;
        var state = CurrentMap.getSearchState();
        var unitType = this._orderUnit.getUnitType();

        if (state !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(unitType);
        }

        result = alias2.call(this);

        if (state !== SearchStateType.NOTSEARCH) {
            this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
        }

        if (!result) {
            if (ForcedWaitUnit !== null) {
                ForcedWaitUnit = null;
            }
            CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
            CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
            CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
        }

        return result;
    };


    var alias3 = EnemyTurn._countAutoActionIndex;
    EnemyTurn._countAutoActionIndex = function () {
        var state = CurrentMap.getSearchState();
        var result = alias3.call(this);

        if (!result) {
            if (ForcedWaitUnit !== null) {
                ForcedWaitUnit = null;
            }
            if (state !== SearchStateType.NOTSEARCH) {
                CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
                CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
                CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
                MapLayer.getMarkingPanel().updateMarkingPanel();
            }
        }
        
        return result;
    };

    var alias4 = BaseCombinationCollector._setUnitRangeCombination;
    BaseCombinationCollector._setUnitRangeCombination = function (misc, filter, rangeMetrics) {
        var i, j, indexArray, list, targetUnit, targetCount, score, combination, aggregation;
        var unit = misc.unit;
        var filterNew = this._arrangeFilter(unit, filter);
        var listArray = this._getTargetListArray(filterNew, misc);
        var listCount = listArray.length;

        //CPが視界外を認識できるならば、この処理は不要(索敵マップ以外では視界外チェックを無効にしておく)
        if (isCPCheckableOutSight || CurrentMap._SearchState === SearchStateType.NOTSEARCH) {
            alias4.call(this, misc, filter, rangeMetrics);
            return;
        }

        if (misc.item !== null && !misc.item.isWeapon()) {
            aggregation = misc.item.getTargetAggregation();
        }
        else if (misc.skill !== null) {
            aggregation = misc.skill.getTargetAggregation();
        }
        else {
            aggregation = null;
        }

        for (i = 0; i < listCount; i++) {
            list = listArray[i];
            targetCount = list.getCount();
            for (j = 0; j < targetCount; j++) {
                targetUnit = list.getData(j);
                if (unit === targetUnit) {
                    continue;
                }

                //追加部分　見えないユニットは認識できない
                if (targetUnit.isInvisible()) {
                    continue;
                }

                if (aggregation !== null && !aggregation.isCondition(targetUnit)) {
                    continue;
                }

                score = this._checkTargetScore(unit, targetUnit);
                if (score < 0) {
                    continue;
                }

                // targetUnit(自分ではなく相手)の現在位置をベースに、一連の範囲を求める
                indexArray = IndexArray.createRangeIndexArray(targetUnit.getMapX(), targetUnit.getMapY(), rangeMetrics);

                misc.targetUnit = targetUnit;
                misc.indexArray = indexArray;
                misc.rangeMetrics = rangeMetrics;

                // 一連の範囲から、実際に移動できる位置を格納した配列を取得する
                misc.costArray = this._createCostArray(misc);

                if (misc.costArray.length !== 0) {
                    // 移動できる位置があるため、組み合わせを作成する
                    combination = this._createAndPushCombination(misc);
                    combination.plusScore = score;
                }
            }
        }
    };

    var alias5 = WeaponAutoAction.enterAutoAction;

    WeaponAutoAction.enterAutoAction = function () {
        if (ForcedWaitUnit === this._unit) {
            return EnterResult.NOTENTER;
        }

        return alias5.call(this);
    };

    var alias6 = ItemAutoAction.enterAutoAction;
    ItemAutoAction.enterAutoAction = function () {
        if (ForcedWaitUnit === this._unit) {
            return EnterResult.NOTENTER;
        }

        return alias6.call(this);
    };

    var alias7 = SkillAutoAction.enterAutoAction;
    SkillAutoAction.enterAutoAction = function () {
        if (ForcedWaitUnit === this._unit) {
            return EnterResult.NOTENTER;
        }

        return alias7.call(this);
    };

    var alias8 = AutoActionBuilder._pushScroll;
    AutoActionBuilder._pushScroll = function (unit, autoActionArray, combination) {
        var direction;
        var x = unit.getMapX();
        var y = unit.getMapY();
        var index = CurrentMap.getIndex(x,y);

        if (CurrentMap.isVisible(index, VisibleType)) {
            alias8.call(this, unit, autoActionArray, combination);
            return;
        }

        if (combination.cource !== null) {
            var count = combination.cource.length;
            for (var i = 0; i < count; i++) {
                direction = combination.cource[i];
                x += XPoint[direction];
                y += YPoint[direction];
                index = CurrentMap.getIndex(x, y);
                if (CurrentMap.isVisible(index, VisibleType)) {
                    alias8.call(this, unit, autoActionArray, combination);
                    break;
                }
            }
        }
        
        return;
    };

    ReinforcementChecker.drawReinforcementChecker= function() {
        var i, reinforceUnit, unitRenderParam;
        var count = this._reinforceUnitArray.length;
        var targetUnit;
        var x;
        var y;
        var index;
        
        for (i = 0; i < count; i++) {
            reinforceUnit = this._reinforceUnitArray[i];
			
            targetUnit = reinforceUnit.unit;
            x = targetUnit.getMapX();
            y = targetUnit.getMapY();
            index = CurrentMap.getIndex(x, y);
            if (!CurrentMap.isVisible(index, VisibleType)) {
                continue;
            }

            unitRenderParam = StructureBuilder.buildUnitRenderParam();
            unitRenderParam.direction = reinforceUnit.direction;
            unitRenderParam.animationIndex = reinforceUnit.unitCounter.getAnimationIndexFromUnit(reinforceUnit.unit);
            unitRenderParam.isScroll = true;
            UnitRenderer.drawScrollUnit(reinforceUnit.unit, reinforceUnit.xPixel, reinforceUnit.yPixel, unitRenderParam);
        }
    };
})();