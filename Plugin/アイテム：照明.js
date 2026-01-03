/*--------------------------------------------------------------------------

修正内容
19/07/20  変数宣言漏れを修正
21/01/06  EnterResult.NOTENTERをEnterResult.NOENTER（Tが抜けている）と誤記したため処理負荷が増加していたバグを修正
21/03/07  射程のある照明アイテムを使用する際、カーソルをユニットに合わせるとエラー落ちするバグを修正
22/02/06  範囲：単体の照明アイテムをイベントコマンド：アイテムの使用で使用した時に照明が0,0に点灯するバグを修正
22/02/06b 照明アイテムを使用した場合CurrentMap.updateUnseenArea();を呼び出して明るさを変更するようにした
          ターン開始のイベントで照明アイテムを使用した場合、行動可能になる時点で明るさが減少するバグを修正
22/04/28  エンコードをUTF8に変更

■対応バージョン
　SRPG Studio Version:1.258

--------------------------------------------------------------------------*/

(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------
    StringTable.ItemInfoToach = '照明';




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------

    //カスタムアイテムに松明を登録
    var alias8= ItemPackageControl.getCustomItemSelectionObject;
    ItemPackageControl.getCustomItemSelectionObject = function (item, keyword) {
        if (keyword === 'Toach') {
            return ToachItemSelection;
        }
        return alias8.call(this, item, keyword);
    };

    var alias9 = ItemPackageControl.getCustomItemUseObject;
    ItemPackageControl.getCustomItemUseObject = function (item, keyword) {
        if (keyword === 'Toach') {
            return ToachItemUse;
        }
        return alias9.call(this, item, keyword);
    };

    var alias10 = ItemPackageControl.getCustomItemInfoObject;
    ItemPackageControl.getCustomItemInfoObject = function (item, keyword) {
        if (keyword === 'Toach') {
            return ToachItemInfo;
        }
        return alias10.call(this, item, keyword);
    };

    var alias11 = ItemPackageControl.getCustomItemAvailabilityObject;
    ItemPackageControl.getCustomItemAvailabilityObject = function (item, keyword) {
        if (keyword === 'Toach') {
            return ToachItemAvailability;
        }
        return alias11.call(this, item, keyword);
    };

    var alias12 = ItemPackageControl.getCustomItemAIObject;
    ItemPackageControl.getCustomItemAIObject = function (item, keyword) {
        if (keyword === 'Toach') {
            return ToachItemAI;
        }
        return alias12.call(this, item, keyword);
    };

    //松明アイテムオブジェクト
    var ToachItemSelection = defineObject(BaseItemSelection,
    {
        enterItemSelectionCycle: function(unit, item) {
            this._unit = unit;
            this._item = item;
            this._targetUnit = this._unit;
            this._targetPos = createPos(this._unit.getMapX(), this._unit.getMapY());
            this._targetClass = null;
            this._targetItem = null;
            this._isSelection = false;
            this._posSelector = createObject(ToachPosSelector);		// 照明はユニット選択しないので専用のToachPosSelectorにしている
            
            return this.setInitialSelection();
        },
        
        moveItemSelectionCycle: function () {
            var result = this._posSelector.movePosSelector();
            if (result === PosSelectorResult.SELECT) {
                if (this.isPosSelectable()) {
                    // 選択した位置を記録する
                    this._targetPos = this._posSelector.getSelectorPos(false);
                    this._isSelection = true;
                    this._posSelector.endPosSelector();
                    return MoveResult.END;
                }
            }
            else if (result === PosSelectorResult.CANCEL) {
                this._isSelection = false;
                this._posSelector.endPosSelector();
                return MoveResult.END;
            }

            return MoveResult.CONTINUE;
        },

        setInitialSelection: function() {
            var rangeType = this._item.getRangeType();
            
            if (rangeType === SelectionRangeType.SELFONLY) {
                this._isSelection = true;
                return EnterResult.NOTENTER;
            }
            else {
                // 照明アイテムは場所に対して使用できる
                this.setPosSelection();
            }
            
            return EnterResult.OK;
        },
        
        setPosSelection: function() {
            var indexArray = IndexArray.createIndexArray(this._unit.getMapX(), this._unit.getMapY(), this._item);
            
            this._posSelector.setPosSelectorType(PosSelectorType.FREE);
            this._posSelector.setPosOnly(this._unit, this._item, indexArray, PosMenuType.Item);
            
            this.setFirstPos();
        },

       isPosSelectable: function () {
            var pos = this._posSelector.getSelectorPos(true);

            if (pos === null) {
                return false;
            }

            return true;
        }
    }
    );

    // 照明アイテム用のPosSelector
    var ToachPosSelector = defineObject(PosSelector,
    {
	    // 対象ユニットを設定しないようにしている（照明は場所にかかるので、対象ユニットを設定すると変に見える）
        setNewTarget: function() {
        }
    }
    );

    var ItemToachUseMode = {
        DEST:0,
        DESTANIME: 1,
        END: 2
    };

    var ToachItemUse = defineObject(BaseItemUse,
    {
        _itemUseParent: null,
        _targetPos : null,
        _dynamicAnime: null,

        enterMainUseCycle: function (itemUseParent) {
            var targetInfo = itemUseParent.getItemTargetInfo();
            var x;
            var y;
            var item = targetInfo.item;
            var generator;
            var anime;
            var spriteWidth;
            var spriteHeight;
            var chipWidth = GraphicsFormat.MAPCHIP_WIDTH;
            var chipHeight = GraphicsFormat.MAPCHIP_HEIGHT;
            var index;

            //索敵マップでなければ、NOTENTER
            if(CurrentMap.getSearchState() === SearchStateType.NOTSEARCH){
                return EnterResult.NOTENTER;
            }

            // itemUseParentとtargetPosを保持
            this._itemUseParent = itemUseParent;
            this._targetPos = targetInfo.targetPos;

            //targetPosを選択させる(範囲の設定が単体の場合も使用者の位置を基準に座標算出する)
            if (this._targetPos === null || item.getRangeType() === SelectionRangeType.SELFONLY) {
                index = ToachControl.getToachIndex(targetInfo.unit, item);
                if (index === null) {
                    return EnterResult.NOTENTER;
                }
                this._targetPos = createPos(CurrentMap.getX(index), CurrentMap.getY(index));
            }

            if (itemUseParent.isItemSkipMode()) {
                this.mainAction();
                return EnterResult.NOTENTER;
            }

            this.changeCycleMode(ItemToachUseMode.DEST);

            return EnterResult.OK;
        },

        moveMainUseCycle: function () {
            var mode = this.getCycleMode();
            var result = MoveResult.CONTINUE;

            if (mode === ItemToachUseMode.DEST) {
                result = this._moveDest();
            }
            else if (mode === ItemToachUseMode.DESTANIME) {
                result = this._moveDestAnime();
            }
            else if (mode === ItemToachUseMode.END) {
                result = this._moveEnd();
            }
		
            return result;
        },

        drawMainUseCycle: function () {
            var mode = this.getCycleMode();

            if (mode === ItemToachUseMode.DESTANIME) {
                this._dynamicAnime.drawDynamicAnime();
            }
        },

        mainAction: function () {
            var session = root.getCurrentSession();
            var targetInfo = this._itemUseParent.getItemTargetInfo();
            var unit = targetInfo.unit;
            var item = targetInfo.item;
            var toachItemInfo = ItemPackageControl.getItemInfoObject(item);
            var unitType = unit.getUnitType();
			var startEndType = root.getCurrentSession().getStartEndType();

            var sightStart;
            var sightEnd;
            var x;
            var y;
            var mapType;

            if (unitType === UnitType.PLAYER) {
                mapType = UnSeenMapType.PLAYERMAP;
            }
            if (unitType === UnitType.ENEMY) {
                mapType = UnSeenMapType.ENEMYMAP;
            }
            if (unitType === UnitType.ALLY) {
                mapType = UnSeenMapType.ALLYMAP;
            }

            x = this._targetPos.x;
            y = this._targetPos.y;
            sightStart = toachItemInfo.getSightStart(item);
            sightEnd = toachItemInfo.getSightEnd(item);

			// ターン開始イベントの場合はCurrentMap.setUnSeenDataTurnStartEventでセットする
			// （ターン開始イベントで明かりをつけた場合は明るさの範囲が減少しないようにした）
			if( startEndType === StartEndType.PLAYER_START || startEndType === StartEndType.ENEMY_START || startEndType === StartEndType.ALLY_START ) {
				CurrentMap.setUnSeenDataTurnStartEvent(x, y, mapType, sightStart, sightEnd);
			}
			// それ以外はCurrentMap.setUnSeenDataでセットする
			else {
				CurrentMap.setUnSeenData(x, y, mapType, sightStart, sightEnd);
			}
			// 明かりを点灯したので表示更新
			CurrentMap.updateUnseenArea();
			
            if (unitType === UnitType.PLAYER && session !== null) {
                session.setMapCursorX(x);
                session.setMapCursorY(y);
            }
        },

        _moveDest: function () {
            this._showAnime(this._targetPos.x, this._targetPos.y);
            this.changeCycleMode(ItemToachUseMode.DESTANIME);

            return MoveResult.CONTINUE;
        },

        _moveDestAnime: function () {
            if (this._dynamicAnime.moveDynamicAnime() !== MoveResult.CONTINUE) {
                this.changeCycleMode(ItemToachUseMode.END);
            }

            return MoveResult.CONTINUE;
        },

        _moveEnd: function () {
            this.mainAction();
            return MoveResult.END;
        },

        _showAnime: function (xTarget, yTarget) {
            var x = LayoutControl.getPixelX(xTarget);
            var y = LayoutControl.getPixelY(yTarget);
            var anime = this._itemUseParent.getItemTargetInfo().item.getItemAnime();
            var pos = LayoutControl.getMapAnimationPos(x, y, anime);

            this._dynamicAnime = createObject(DynamicAnime);
            this._dynamicAnime.startDynamicAnime(anime, pos.x, pos.y);
        }
    }
    );

    var ToachItemInfo = defineObject(BaseItemInfo,
    {
        drawItemInfoCycle: function (x, y) {
            ItemInfoRenderer.drawKeyword(x, y, this.getItemTypeName(StringTable.ItemInfoToach));

            y += ItemInfoRenderer.getSpaceY();

            this.drawRange(x, y, this._item.getRangeValue(), this._item.getRangeType());
        },

        getSightStart: function (item) {
            var sightStart = 0;

            if (typeof item.custom.sightStart === 'number') {
                sightStart = item.custom.sightStart;
            }

            return  sightStart;
        },


        getSightEnd: function (item) {
            var sightEnd = 5;

            if (typeof item.custom.sightEnd === 'number') {
                sightEnd = item.custom.sightEnd;
            }

            return sightEnd;
        },

        getInfoPartsCount: function () {
            return 2;
        },

        _drawValue: function (x, y) {

        }

        
    }
    );

    var ToachItemAvailability = defineObject(BaseItemAvailability,
    {
        isPosEnabled: function (unit, item, x, y) {
            return true;
        },

        isItemAllowed: function (unit, targetUnit, item) {
            if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
                return true;
            }
            return false;
        },
        _checkSelfOnly: function (unit, item) {
            return true;
        },

        _checkMulti: function (unit, item) {
            return true;
        },

        _checkAll: function (unit, item) {
            return true;
        }
    }
    );

    var ToachItemAI = defineObject(BaseItemAI,
    {
        getItemScore: function (unit, combination) {
            var score = AIValue.MIN_SCORE;
            var percent;

            //明るくすることを優先させる
            if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
                score = 300;
            }

            percent = this._getInvisiblePercent(unit.getUnitType());

            //マップの半分以上が見えているならば、明るくしない
            if (percent < 50) {
                score = AIValue.MIN_SCORE;
            }

            return score;
        },

        getActionTargetType: function (unit, item) {
            return ActionTargetType.SINGLE;
        },

        _getInvisiblePercent: function (type) {
            var size = CurrentMap.getSize();
            var count = size;

            for (var i = 0; i < size; i++) {
                if (CurrentMap.isVisible(i, type)) {
                    count--;
                }
            }

            return Math.floor(count*100 / size);
        }
    }
    );

    // AI時にどこを照らすかを求める
    var ToachControl = {
        _TargetIndexArray:[],
        _ScoreArray: [],
        _Simulator: null,

        getToachIndex: function (targetUnit, item) {
            var rangeType = item.getRangeType();
            var index = 0;

            this._Simulator = this._getSimulator();

            this._TargetIndexArray = [];
            this._ScoreArray = [];

            if (this._Simulator === null) {
                return null;
            }

            if (rangeType === SelectionRangeType.SELFONLY) {
                index = CurrentMap.getIndex(targetUnit.getMapX(), targetUnit.getMapY());
            }

            if (rangeType === SelectionRangeType.MULTI) {
                index = this._getMultiRangeIndex(targetUnit, item);
            }

            if (rangeType === SelectionRangeType.ALL) {
                index = this._getAllRangeIndex(targetUnit, item);
            }

            return index;
        },

        _getMultiRangeIndex: function (targetUnit, item) {
            var count;
            var unitType = targetUnit.getUnitType();
            var index;
            var toachItemInfo = ItemPackageControl.getItemInfoObject(item);
            var sightStart = toachItemInfo.getSightStart(item);
            var sightEnd = toachItemInfo.getSightEnd(item);
            var x = targetUnit.getMapX();
            var y = targetUnit.getMapY();

            this._TargetIndexArray = IndexArray.getBestIndexArray(targetUnit.getMapX(), targetUnit.getMapY(), 0, item.getRangeValue());

            count = this._TargetIndexArray.length;

            for (var i = 0; i < count; i++) {
                index = this._TargetIndexArray[i];
                this._simulateScore(unitType, index, sightStart,sightEnd);
            }

            this._TargetIndexArray = this._getRatingIndexArray();

            return this._getDistantRatingIndex(x, y);
        },

        _getAllRangeIndex: function (targetUnit,item) {
            var count;
            var unitType = targetUnit.getUnitType();
            var index;
            var toachItemInfo = ItemPackageControl.getItemInfoObject(item);
            var sightStart = toachItemInfo.getSightStart(item);
            var sightEnd = toachItemInfo.getSightEnd(item);
            var x = targetUnit.getMapX();
            var y = targetUnit.getMapY();
            var mapSize = CurrentMap.getSize();
            var i;

            for (i = 0; i < mapSize; i++) {
                this._TargetIndexArray.push(i);
            }

            count = this._TargetIndexArray.length;

            for (i = 0; i < count; i++) {
                index = this._TargetIndexArray[i];
                this._simulateScore(unitType, index, sightStart, sightEnd);
            }

            this._TargetIndexArray = this._getRatingIndexArray();

            return this._getDistantRatingIndex(x, y);
        },

        _simulateScore: function (type,index, sightStart, sightEnd) {
            var simulateArray = [];
            var simulateArrayLength;
            var x = CurrentMap.getX(index);
            var y = CurrentMap.getY(index);
            var index2;
            var score;

            this._Simulator.startSimulationRange(x, y, sightStart, sightEnd);
            simulateArray = this._Simulator.getSimulationIndexArray();
            simulateArrayLength = simulateArray.length;
            score = simulateArrayLength;

            for (var j = 0; j < simulateArrayLength; j++) {
                index2 = simulateArray[j];
                if (CurrentMap.isVisible(index2, type)) {
                    score--;
                }
            }

            this._ScoreArray.push(score);
        },

        _getRatingIndexArray:function(){
            var length = Math.min(this._TargetIndexArray.length, this._ScoreArray.length);
            var array = [];
            var maxScore;
            var score;
            var index;

            maxScore = Math.max.apply(null, this._ScoreArray);
            for (var i = 0; i < length; i++) {
                score = this._ScoreArray[i];
                index = this._TargetIndexArray[i];
                if (score === maxScore) {
                    array.push(index);
                }
            }

            return array;
        },

        _getDistantRatingIndex:function(x,y){
            var length = this._TargetIndexArray.length;
            var index;
            var indexX;
            var indexY;
            var maxDist = 0;
            var dist = 0;
            var targetIndex;
            for (var i = 0; i < length; i++) {
                index = this._TargetIndexArray[i];
                indexX = CurrentMap.getX(index);
                indexY = CurrentMap.getY(index);
                dist = (Math.abs(x - indexX) + Math.abs(y - indexY));
                if (dist > maxDist) {
                    maxDist = dist;
                    targetIndex = index;
                }
            }
            return index;
        },

        _getSimulator:function(){
            var session = root.getCurrentSession();
            var simulator;

            if(session ===null){
                return null;
            }

            simulator = session.createMapSimulator();

            simulator.disableMapUnit();
            simulator.disableTerrain();
            simulator.disableRestrictedPass();

            return simulator;
        }
    };
})();