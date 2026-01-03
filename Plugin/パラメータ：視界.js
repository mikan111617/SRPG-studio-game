/*--------------------------------------------------------------------------

修正内容
22/04/28  エンコードをUTF8に変更
          ParamType.SGTがFPEPプラグインのEPと重複していた為値を200に変更
          パラメータ名「視界」を変更しやすいよう設定追加
          「視界」を常に表示可能な設定を追加
22/04/29  「視界」の設定を変更し、「常に表示」「常に非表示」「索敵マップのみ表示」とした
22/09/11  アイテム：松明.js対応
23/03/01  デフォルトの視界範囲設定「UnitDefaultSight」を追加

■対応バージョン
　SRPG Studio Version:1.78_v2

--------------------------------------------------------------------------*/

(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------
ParamType.SGT = 200;			// パラメータ：視界の内部定義番号

var ParamNameSight = '\視\界';	// パラメータ名（視界）※文字化け対策で\を付加しています
var dispSightMode  = 0;			// 視界パラメータ表示モード（1:常に表示、2:常に非表示 それ以外:索敵マップのみ表示）

var UnitDefaultSight = 3;		// デフォルトの視界範囲




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------

    UnitParameter.SGT = defineObject(BaseUnitParameter,
    {
        getParameterType: function () {
            return ParamType.SGT;
        },

        isParameterDisplayable: function () {
            // dispSightModeが2なら常に非表示
            if ( dispSightMode === 2 ) {
                return false;
            }

            // dispSightModeが1なら常に表示
            if ( dispSightMode === 1 ) {
                return true;
            }

            // それ以外は索敵マップのみ表示
            if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
                return false;
            }
            return true;
        },

        getUnitValue: function (unit) {
            var sight = UnitDefaultSight;

            if (typeof unit.custom.sight === 'number') {
                sight = unit.custom.sight;
            }

            if (typeof unit.custom.tmpsight === 'number') {
                sight += unit.custom.tmpsight;
            }

            return sight;
        },

        setUnitValue: function (unit, value) {
            unit.custom.sight = value;
        },

        getParameterBonus: function (obj) {
            var sight;

            if (typeof obj.custom.sight === 'number') {
                sight = obj.custom.sight;
            }
            else {
                sight = 0;
            }

            return sight;
        },

        getGrowthBonus: function (obj) {
            var sight;

            if (typeof obj.custom.sightGrowthBonus === 'number') {
                sight = obj.custom.sightGrowthBonus;
            }
            else {
                sight = 0;
            }

            return sight;
        },

        getDopingParameter: function (obj) {
            var sightDoping;

            if (typeof obj.custom !== 'object') {
                return 0;
            }

            if (typeof obj.custom.sightDoping === 'number') {
                sightDoping = obj.custom.sightDoping;
            }
            else {
                sightDoping = 0;
            }

            return sightDoping;
        },

        getAssistValue: function (obj) {
            return 0;
        },

        getMaxValue: function (unit) {
            var sightMax;

            if (DataConfig.isClassLimitEnabled()) {
                if (typeof unit.getClass().custom.sightMax === 'number') {
                    sightMax = unit.getClass().custom.sightMax;
                }
                else {
                    sightMax = 20;
                }
            }
            else {
                if (typeof root.getMetaSession().global.sightMax === 'number') {
                    sightMax = root.getMetaSession().global.sightMax;
                }
                else {
                    sightMax = 20;
                }
            }

            return sightMax;
        },

        getMinValue: function (unit) {
            var sightMin;

            if (DataConfig.isClassLimitEnabled()) {
                if (typeof unit.getClass().custom.sightMin === 'number') {
                    sightMin = unit.getClass().custom.sightMin;
                }
                else {
                    sightMin = 0;
                }
            }
            else {
                if (typeof root.getMetaSession().global.sightMin === 'number') {
                    sightMin = root.getMetaSession().global.sightMin;
                }
                else {
                    sightMin = 0;
                }
            }

            return sightMin;
        },

        getParameterName: function () {
            return ParamNameSight;
        }
    }
    );

    var alias1 = ParamGroup._configureUnitParameters;
    ParamGroup._configureUnitParameters = function (groupArray) {
        alias1.call(this, groupArray);
        groupArray.appendObject(UnitParameter.SGT);
    };
})();